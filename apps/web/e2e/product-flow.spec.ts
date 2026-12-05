import { expect, test, type Page, type Route } from "@playwright/test";
import type { Project, PublicUser } from "../src/lib/api.js";

type TestState = { project: Project | null };
type Session = { user: PublicUser | null };

const client: PublicUser = {
  id: "client-1",
  email: "client@example.test",
  name: "Avery Client",
  role: "CLIENT",
};
const freelancer: PublicUser = {
  id: "freelancer-1",
  email: "freelancer@example.test",
  name: "Morgan Freelancer",
  role: "FREELANCER",
};

async function json(route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installApiMocks(page: Page, state: TestState, session: Session) {
  await page.route("**/api/csrf", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Set-Cookie": "paypact_csrf=e2e-token; Path=/; SameSite=Lax" },
      body: JSON.stringify({ csrfToken: "e2e-token" }),
    });
  });
  await page.route("**/api/auth/me", async (route) => {
    if (!session.user) {
      await json(route, 401, { error: { code: "UNAUTHORIZED", message: "Unauthorized" } });
      return;
    }
    await json(route, 200, { user: session.user, bank: null });
  });
  await page.route("**/api/auth/login", async (route) => {
    const body = route.request().postDataJSON() as { email?: string };
    session.user = body.email === freelancer.email ? freelancer : client;
    await json(route, 200, { user: session.user });
  });
  await page.route("**/api/auth/logout", async (route) => {
    session.user = null;
    await json(route, 200, { ok: true });
  });
  await page.route("**/api/health", (route) =>
    json(route, 200, { ok: true, payments: "fake", payoutsEnabled: false }),
  );
  await page.route("**/api/projects", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await json(route, 200, { projects: state.project ? [state.project] : [] });
      return;
    }
    if (request.method() === "POST") {
      expect(request.headers()["x-csrf-token"]).toBe("e2e-token");
      const body = request.postDataJSON() as {
        title: string;
        description?: string;
        totalAmountPaise: string;
        milestones: Array<{ title: string; description?: string; amountPaise: string }>;
      };
      state.project = {
        id: "project-1",
        title: body.title,
        description: body.description,
        status: "DRAFT",
        totalAmountPaise: body.totalAmountPaise,
        clientId: client.id,
        freelancerId: freelancer.id,
        client: { id: client.id, name: client.name, email: client.email },
        freelancer: { id: freelancer.id, name: freelancer.name, email: freelancer.email },
        milestones: body.milestones.map((milestone, index) => ({
          id: `milestone-${index + 1}`,
          title: milestone.title,
          description: milestone.description,
          amountPaise: milestone.amountPaise,
          status: "PENDING",
          orderIndex: index,
          revisionCount: 0,
        })),
      };
      await json(route, 201, { project: state.project });
      return;
    }
    await json(route, 405, { error: { code: "METHOD_NOT_ALLOWED", message: "Not allowed" } });
  });
  await page.route("**/api/projects/**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname.endsWith("/log")) {
      await json(route, 200, { ledger: [], events: [] });
      return;
    }
    if (pathname.endsWith("/fund/simulate")) {
      expect(request.headers()["x-csrf-token"]).toBe("e2e-token");
      if (state.project) {
        state.project.status = "FUNDED";
        state.project.milestones.forEach((milestone) => (milestone.status = "FUNDED"));
      }
      await json(route, 200, { project: state.project, simulated: true });
      return;
    }
    if (request.method() === "GET" && state.project) {
      await json(route, 200, { project: state.project });
      return;
    }
    await json(route, 404, { error: { code: "NOT_FOUND", message: "Not found" } });
  });
  await page.route("**/api/milestones/**", async (route) => {
    const request = route.request();
    expect(request.headers()["x-csrf-token"]).toBe("e2e-token");
    const pathname = new URL(request.url()).pathname;
    const milestone = state.project?.milestones[0];
    if (!state.project || !milestone) {
      await json(route, 404, { error: { code: "NOT_FOUND", message: "Not found" } });
      return;
    }
    if (pathname.endsWith("/submit")) {
      milestone.status = "SUBMITTED";
      milestone.deliverableUrl = "https://example.test/deliverable";
      milestone.submittedAt = new Date().toISOString();
      await json(route, 200, { project: state.project });
      return;
    }
    if (pathname.endsWith("/approve")) {
      milestone.status = "RELEASED";
      state.project.status = "COMPLETED";
      await json(route, 200, { milestoneId: milestone.id, alreadyReleased: false });
      return;
    }
    await json(route, 404, { error: { code: "NOT_FOUND", message: "Not found" } });
  });
}

async function signIn(page: Page, email: string) {
  await page.goto("/login");
  const status = await page.evaluate(async (userEmail) => {
    const csrfResponse = await fetch("/api/csrf", { credentials: "include" });
    const { csrfToken } = (await csrfResponse.json()) as { csrfToken: string };
    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify({ email: userEmail, password: "Password123!" }),
    });
    return response.status;
  }, email);
  expect(status).toBe(200);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Projects", level: 1 })).toBeVisible();
}

test("client and freelancer complete a funded milestone lifecycle", async ({ browser }) => {
  const state: TestState = { project: null };
  const clientPage = await browser.newPage();
  const clientSession: Session = { user: null };
  await installApiMocks(clientPage, state, clientSession);
  await clientPage.goto("/login");
  await clientPage.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(clientPage.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => clientPage.evaluate(() => getComputedStyle(document.body).backgroundColor))
    .toBe("rgb(21, 26, 22)");
  await clientPage.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(clientPage.locator("html")).toHaveAttribute("data-theme", "light");
  await signIn(clientPage, client.email);

  await clientPage.getByRole("link", { name: "New project" }).first().click();
  await clientPage.getByLabel("Project name").fill("Website redesign");
  await clientPage.getByLabel("Freelancer email").fill(freelancer.email);
  await clientPage.getByLabel("Total project budget (INR)").fill("100.00");
  await clientPage.getByLabel("Name", { exact: true }).fill("First draft");
  await clientPage.getByLabel("Amount (INR)").fill("100.00");
  await clientPage.getByRole("button", { name: "Create project" }).click();
  await expect(clientPage.getByRole("heading", { name: "Website redesign" })).toBeVisible();

  await clientPage.getByRole("button", { name: "Simulate funding" }).click();
  await expect(clientPage.getByText("FUNDED").first()).toBeVisible();

  const freelancerPage = await browser.newPage();
  const freelancerSession: Session = { user: null };
  await installApiMocks(freelancerPage, state, freelancerSession);
  await signIn(freelancerPage, freelancer.email);
  await freelancerPage.getByRole("link", { name: /Website redesign/ }).click();
  await freelancerPage.getByLabel("Deliverable link").fill("https://example.test/deliverable");
  await freelancerPage.getByRole("button", { name: "Submit deliverable" }).click();
  await expect(freelancerPage.getByText("SUBMITTED", { exact: true })).toBeVisible();

  await clientPage.goto("/projects/project-1");
  await clientPage.getByRole("button", { name: "Approve & release" }).click();
  await expect(clientPage.getByText("COMPLETED", { exact: true })).toBeVisible();
  await expect(clientPage.getByText("RELEASED", { exact: true })).toBeVisible();

  await clientPage.close();
  await freelancerPage.close();
});

test("Google-only account creation requires a client or freelancer role", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("group", { name: "Role" })).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveCount(0);
  await expect(page.getByLabel("Password")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Client" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Freelancer" }).click();
  await expect(page.getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true");
});

test("marketing waitlist exposes its confirmation and works on narrow screens", async ({ page }) => {
  await page.route("**/api/waitlist", async (route) => {
    expect(route.request().method()).toBe("POST");
    await json(route, 201, { ok: true });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("http://127.0.0.1:5174");
  await expect(page.getByRole("heading", { name: "Fund the work. Release by milestone." })).toBeVisible();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
    .toBe("rgb(21, 26, 22)");
  await page.reload();
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Freelancer", exact: true }).click();
  await expect(page.getByRole("button", { name: "Freelancer", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Email").fill("freelancer@example.test");
  await page.getByRole("button", { name: "Join the early access list" }).click();
  await expect(page.getByRole("status")).toContainText("You’re on the list");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
});
