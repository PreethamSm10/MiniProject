import { useState, type FormEvent } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

const pageContent: Record<string, { eyebrow: string; title: string; summary: string; points: string[] }> = {
  pricing: {
    eyebrow: "Pricing",
    title: "One clear fee. No subscription.",
    summary: "PayPact charges a 2% platform fee when a milestone is released. There is no monthly plan or setup charge.",
    points: ["Project scope and milestone amounts are agreed up front.", "Funds are allocated milestone by milestone.", "Review window and revision terms are visible to both parties."],
  },
  docs: {
    eyebrow: "Resources",
    title: "A practical guide to the pact.",
    summary: "Create a project, write down what each milestone includes, fund the work, then review and release each delivery.",
    points: ["Keep acceptance criteria specific and measurable.", "Attach delivery links and notes to the milestone.", "Use the project activity record to follow decisions."],
  },
  "docs/api": {
    eyebrow: "Developer documentation",
    title: "Connect your project workflow.",
    summary: "The public API reference is being prepared. The product workflow covers project setup, funding, delivery, review, and release.",
    points: ["Create one project agreement for each engagement.", "Use milestone records to keep delivery and review in sequence.", "Contact the team for API access information."],
  },
  blog: {
    eyebrow: "Journal",
    title: "Notes on better freelance work.",
    summary: "Ideas for making payment terms, scope, reviews, and handoffs clearer for independent teams.",
    points: ["Write the definition of done before the first invoice.", "Use milestones to keep long projects understandable.", "Leave useful feedback next to the submitted work."],
  },
  escrow: {
    eyebrow: "How funds work",
    title: "Agree first. Fund before delivery.",
    summary: "The project records the agreed total and milestone amounts. Funding is represented as a project state before delivery work begins.",
    points: ["Both parties can see project funding status.", "Approved milestone amounts are released individually.", "Funding and release events remain in the project log."],
  },
  disputes: {
    eyebrow: "Resolution",
    title: "Keep disagreements grounded in the work.",
    summary: "When expectations differ, refer to the written milestone, submitted delivery, revision notes, and activity history.",
    points: ["Record a clear explanation of the issue.", "Include relevant links or files with the evidence.", "Do not treat a dispute action as an automatic refund."],
  },
  about: {
    eyebrow: "About PayPact",
    title: "Clear agreements for independent work.",
    summary: "PayPact is designed around the moments that cause friction in freelance projects: scope, payment timing, reviews, and handoffs.",
    points: ["Make the agreement visible to both sides.", "Tie releases to agreed milestones.", "Keep an understandable record of decisions."],
  },
  contact: {
    eyebrow: "Contact",
    title: "Talk to the PayPact team.",
    summary: "Questions about a project or early access? Send a note and include the project or account email when relevant.",
    points: ["Product questions: hello@paypact.in", "Support questions: support@paypact.in", "Do not email bank account credentials."],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy matters.",
    summary: "This page summarizes privacy considerations for the PayPact product. Do not enter financial or sensitive personal information in local workflows.",
    points: ["Use test information in this preview.", "Never share passwords or full bank details by email.", "Contact support with data access or deletion requests."],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms for the product preview.",
    summary: "These pages illustrate a project workflow and do not create a real escrow, payment, or legal agreement.",
    points: ["Review all terms with the other party before work starts.", "Local sign-in stores a session in this browser.", "Payment actions are not connected to a live provider."],
  },
  integrations: {
    eyebrow: "Integrations",
    title: "Keep your workflow connected.",
    summary: "The integrations catalogue is not enabled in this preview. Project records can still link to the tools and deliverables your team already uses.",
    points: ["Add a deliverable URL to a milestone.", "Keep relevant notes with the project record.", "Ask the team about integration availability."],
  },
  changelog: {
    eyebrow: "Product updates",
    title: "What’s changing at PayPact.",
    summary: "Recent work focuses on the core project lifecycle: creating an agreement, writing milestones, tracking delivery, and recording decisions.",
    points: ["Improved milestone planning.", "A clearer project activity view.", "A lighter, more consistent interface."],
  },
  roadmap: {
    eyebrow: "Roadmap",
    title: "Building toward calmer project handoffs.",
    summary: "Planned work is informed by the core workflow and feedback from freelancers and clients.",
    points: ["Make project status easier to scan.", "Improve milestone review and evidence handling.", "Expand integrations after the core flow is stable."],
  },
  careers: {
    eyebrow: "Careers",
    title: "Build a fairer way to work together.",
    summary: "There are no open roles listed in this preview. Reach out if you work on payments, independent work, or product design.",
    points: ["Product and service design.", "Secure payment infrastructure.", "Tools for independent teams."],
  },
  press: {
    eyebrow: "Press",
    title: "PayPact press information.",
    summary: "For company information, product screenshots, or interview requests, contact the team.",
    points: ["Company: PayPact", "Product: milestone-based freelance project workflow", "Press enquiries: hello@paypact.in"],
  },
  guides: {
    eyebrow: "Guides",
    title: "Set a project up with fewer surprises.",
    summary: "Start with a clear outcome, make each milestone independently reviewable, and define the review window before work begins.",
    points: ["Describe the deliverable, not just the activity.", "Agree on revision rounds and review timing.", "Use concise notes when requesting changes."],
  },
  community: {
    eyebrow: "Community",
    title: "A better way to work is shared work.",
    summary: "The community space is not open in this preview. Send feedback or questions to the PayPact team.",
    points: ["Share a workflow challenge.", "Tell us what makes project handoffs easier.", "Reach the team at hello@paypact.in."],
  },
  status: {
    eyebrow: "Service status",
    title: "Local environment status.",
    summary: "You are using a local product preview. Availability of local services depends on your development environment.",
    points: ["Marketing site: available in this environment.", "Workspace: project records use this browser's storage.", "Payments: do not submit real payment credentials here."],
  },
  security: {
    eyebrow: "Security",
    title: "Treat project and payment data carefully.",
    summary: "This preview is intended for development. Do not enter production bank or payment data.",
    points: ["Use test data in local environments.", "Keep passwords and API credentials private.", "Report security concerns to security@paypact.in."],
  },
  cookies: {
    eyebrow: "Privacy",
    title: "Cookies and local storage.",
    summary: "This environment uses browser storage for theme and session preferences. Clearing site data removes those local preferences.",
    points: ["Theme choice is stored in local storage.", "Session details stay in browser storage.", "Production sign-in requires a configured authentication service."],
  },
};

const demoSteps = [
  { title: "Write the pact", detail: "Set the project total, define the outcome, and split the work into reviewable milestones." },
  { title: "Fund the project", detail: "The client funds the agreed project before delivery work begins." },
  { title: "Submit delivery", detail: "The freelancer attaches the work and a note to the milestone." },
  { title: "Review and release", detail: "The client approves the milestone or requests a revision. The project record updates." },
];

export function InfoPage() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const pageKey = pathname.replace(/^\/+|\/+$/g, "") || "docs";
  const content = pageContent[pageKey];
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [disputeSaved, setDisputeSaved] = useState(false);
  const [storageError, setStorageError] = useState("");

  function submitRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  function submitDispute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const current = JSON.parse(localStorage.getItem("paypact.demo.disputes") ?? "[]");
      if (!Array.isArray(current)) throw new Error("Stored dispute data is invalid.");
      current.unshift({
        project: String(formData.get("project") ?? "").trim(),
        issue: String(formData.get("issue") ?? "").trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("paypact.demo.disputes", JSON.stringify(current));
      setStorageError("");
      setDisputeSaved(true);
    } catch (error) {
      console.error("Unable to save the dispute note.", error);
      setStorageError("The dispute could not be saved in this browser. Check storage access and try again.");
    }
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="container min-h-[70vh] pb-20 pt-28">
        {pageKey === "demo" ? (
          <section className="mx-auto max-w-3xl border border-paypact-bg-border bg-paypact-bg-elevated p-6 sm:p-10" aria-label="Interactive project workflow">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-paypact-accent-primary">Project workflow · {step + 1}/{demoSteps.length}</p>
            <h1 className="mt-5 font-serif text-5xl italic text-paypact-accent-primary">{demoSteps[step].title}</h1>
            <p className="mt-5 max-w-xl text-body-1 text-paypact-text-secondary">{demoSteps[step].detail}</p>
            <div className="mt-9 flex gap-2" aria-label="Workflow progress">
              {demoSteps.map((item, index) => (
                <button key={item.title} type="button" className={`h-1 flex-1 ${index <= step ? "bg-paypact-accent-primary" : "bg-paypact-bg-border"}`} onClick={() => setStep(index)} aria-label={`Go to step ${index + 1}`} aria-current={index === step ? "step" : undefined} />
              ))}
            </div>
            <div className="mt-7 flex items-center justify-between">
              <Button variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}><ChevronLeft size={16} /> Previous</Button>
              {step < demoSteps.length - 1 ? (
                <Button onClick={() => setStep((value) => Math.min(demoSteps.length - 1, value + 1))}>Next <ChevronRight size={16} /></Button>
              ) : (
                <Button asChild><Link to="/signup">Create an account <ArrowRight size={16} /></Link></Button>
              )}
            </div>
          </section>
        ) : pageKey === "forgot-password" ? (
          <section className="mx-auto max-w-xl border border-paypact-bg-border bg-paypact-bg-elevated p-6 sm:p-9">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-paypact-accent-primary">Account help</p>
            <h1 className="mt-4 font-serif text-5xl">Reset your password.</h1>
            {submitted ? (
              <p className="mt-5 border border-paypact-accent-primary/30 bg-paypact-accent-muted p-4 text-body-3 text-paypact-text-primary" role="status">
                Password reset is not configured for this workspace.
              </p>
            ) : (
              <form className="mt-7 space-y-4" onSubmit={submitRecovery}>
                <label className="block text-caption-1 text-paypact-text-secondary" htmlFor="reset-email">Email address</label>
                <input className="input" type="email" id="reset-email" name="email" autoComplete="email" required />
                <Button type="submit">Continue <ArrowRight size={16} /></Button>
              </form>
            )}
            <Link to="/login" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-paypact-accent-primary"><ChevronLeft size={16} /> Back to sign in</Link>
          </section>
        ) : pageKey === "disputes" ? (
          <section className="mx-auto max-w-3xl border border-paypact-bg-border bg-paypact-bg-elevated p-6 sm:p-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-paypact-accent-primary">Resolution</p>
            <h1 className="mt-5 font-serif text-5xl">Raise a project dispute.</h1>
            {disputeSaved ? (
              <p className="mt-6 border border-paypact-accent-primary/30 bg-paypact-accent-muted p-4 text-body-3 text-paypact-text-primary" role="status">
                Your dispute note is saved in this browser. No payment or refund was processed.
              </p>
            ) : (
              <>
                <p className="mt-5 text-body-2 text-paypact-text-secondary">Record the project and explain the issue. The note stays in this browser.</p>
                <form className="mt-7 space-y-5" onSubmit={submitDispute}>
                  <div>
                    <label className="label" htmlFor="dispute-project">Project name or ID</label>
                    <input className="input" id="dispute-project" name="project" defaultValue={searchParams.get("project") ?? ""} required maxLength={120} />
                  </div>
                  <div>
                    <label className="label" htmlFor="dispute-issue">What happened?</label>
                    <textarea className="input min-h-32 resize-y" id="dispute-issue" name="issue" required minLength={10} maxLength={2000} />
                  </div>
                  {storageError && <p className="error-message" role="alert">{storageError}</p>}
                  <Button type="submit">Record dispute <ArrowRight size={16} /></Button>
                </form>
              </>
            )}
          </section>
        ) : content ? (
          <section className="mx-auto max-w-5xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-paypact-accent-primary">{content.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[0.98] sm:text-7xl">{content.title}</h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-paypact-text-secondary">{content.summary}</p>
            <div className="mt-10 grid gap-px border border-paypact-bg-border bg-paypact-bg-border sm:grid-cols-3">
              {content.points.map((point, index) => (
                <article key={point} className="bg-paypact-bg-elevated p-6">
                  <p className="font-mono text-xs text-paypact-accent-primary">0{index + 1}</p>
                  <p className="mt-5 text-sm leading-relaxed text-paypact-text-secondary">{point}</p>
                </article>
              ))}
            </div>
            {pageKey === "contact" ? (
              <a className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-paypact-accent-primary text-sm text-paypact-accent-primary" href="mailto:hello@paypact.in">Email the team <ArrowUpRight size={16} /></a>
            ) : (
              <Link className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-paypact-accent-primary text-sm text-paypact-accent-primary" to="/signup">Explore PayPact <ArrowRight size={16} /></Link>
            )}
          </section>
        ) : (
          <section className="mx-auto max-w-xl border border-paypact-bg-border bg-paypact-bg-elevated p-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-paypact-accent-primary">404 / Not found</p>
            <h1 className="mt-4 font-serif text-5xl">This page isn’t here.</h1>
            <Link to="/" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-paypact-accent-primary">Return home <ArrowRight size={16} /></Link>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
