export class ApiError extends Error {
  code: string;
  status: number;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const API = import.meta.env.VITE_API_URL ?? "";

export function assetUrl(url: string): string {
  return url.startsWith("/uploads/") ? `${API}${url}` : url;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCsrf() {
  const match = document.cookie.match(/(?:^|; )paypact_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const method = (init.method ?? "GET").toUpperCase();
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (method !== "GET" && method !== "HEAD") {
    if (!readCsrf()) {
      const csrfResponse = await fetch(`${API}/api/csrf`, { credentials: "include" });
      if (!csrfResponse.ok) {
        throw new ApiError(csrfResponse.status, "CSRF_BOOTSTRAP_FAILED", "Could not start a secure request.");
      }
    }
    const csrf = readCsrf();
    if (!csrf) throw new ApiError(403, "CSRF_TOKEN_MISSING", "A security token is missing. Refresh and try again.");
    headers.set("x-csrf-token", csrf);
  }
  const res = await fetch(`${API}${path}`, { ...init, headers, credentials: "include" });
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      throw new ApiError(
        res.status,
        "INVALID_RESPONSE",
        res.ok ? "The server returned an invalid response." : `Request failed (${res.status}).`,
      );
    }
  }
  if (!res.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : null;
    const code = typeof error?.code === "string" ? error.code : "REQUEST_FAILED";
    const message = typeof error?.message === "string" ? error.message : res.statusText;
    throw new ApiError(res.status, code, message);
  }
  return body as T;
}

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: "CLIENT" | "FREELANCER";
};

export type BankSummary = {
  accountHolderName: string;
  accountNumberLast4: string;
  ifsc: string;
  bankName: string;
} | null;

export type Milestone = {
  id: string;
  title: string;
  description?: string | null;
  amountPaise: string;
  status: string;
  orderIndex: number;
  revisionCount: number;
  dueAt?: string | null;
  deliverableUrl?: string | null;
  submitNote?: string | null;
  revisionNote?: string | null;
  submittedAt?: string | null;
};

export type Project = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  totalAmountPaise: string;
  clientId: string;
  freelancerId: string;
  paymentLinkUrl?: string | null;
  terminationProposal?: {
    proposedBy?: string;
    freelancerAmountPaise?: string;
    note?: string | null;
  } | null;
  milestones: Milestone[];
  client?: { id: string; name: string; email: string };
  freelancer?: { id: string; name: string; email: string };
};

export type MeResponse = { user: PublicUser; bank: BankSummary };
