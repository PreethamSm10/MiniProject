import { ClipboardList, FileUp, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Agree on the work",
    description:
      "Set the project total, describe each deliverable, and agree on review timing and revisions.",
  },
  {
    number: "02",
    icon: FileUp,
    title: "Submit a milestone",
    description:
      "Share the delivery and a note on the milestone so the client can review the work in context.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Review and release",
    description:
      "Approve the delivery or request a revision. Approved milestone amounts are released individually.",
  },
];

export function HowItWorks() {
  return (
    <section
      className="section border-y border-paypact-bg-border bg-paypact-bg-elevated"
      aria-labelledby="how-it-works-heading"
    >
      <div className="container">
        <div className="mb-12 max-w-3xl">
          <p className="mb-3 text-caption-1 font-semibold uppercase tracking-[0.16em] text-paypact-accent-primary">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="text-heading-2 md:text-heading-1 text-balance"
          >
            A clear flow, from brief to release
          </h2>
        </div>

        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="card flex min-h-64 flex-col p-6 md:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-paypact-text-muted">
                  {step.number}
                </span>
                <step.icon
                  className="h-5 w-5 text-paypact-accent-primary"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-10 text-heading-4 text-paypact-text-primary">
                {step.title}
              </h3>
              <p className="mt-3 text-body-3 text-paypact-text-secondary">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
