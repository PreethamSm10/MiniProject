import {
  FileText,
  Clock,
  RotateCcw,
  ListChecks,
  CircleDollarSign,
} from "lucide-react";

const BENEFITS = [
  {
    icon: FileText,
    title: "Written project terms",
    description:
      "Keep the deliverable, amount, due date, and review terms together before work starts.",
  },
  {
    icon: Clock,
    title: "A defined review window",
    description:
      "Set a clear timeframe for reviewing submitted work or asking for a revision.",
  },
  {
    icon: RotateCcw,
    title: "Revision limits",
    description:
      "Agree on up to two revision rounds per milestone to keep expectations clear.",
  },
  {
    icon: ListChecks,
    title: "A shared project record",
    description:
      "Keep delivery links, notes, approvals, and revision requests attached to each milestone.",
  },
  {
    icon: CircleDollarSign,
    title: "Clear platform fee",
    description:
      "The platform fee is 2% of released milestone amounts, with no monthly subscription.",
  },
];

export function Benefits() {
  return (
    <section
      id="benefits"
      className="section bg-paypact-bg-base"
      aria-labelledby="benefits-heading"
    >
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="benefits-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4">
            Agree on the details before work begins
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty">
            Put scope, review timing, and payment terms in one place both sides can refer to.
          </p>
        </div>

        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="list"
          aria-label="Benefits"
        >
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="card p-6"
              role="listitem"
            >
              <div className="flex items-start gap-4">
                <div
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-paypact-accent-muted text-paypact-accent-primary"
                  aria-hidden="true"
                >
                <benefit.icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-heading-5 text-paypact-text-primary mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-body-3 text-paypact-text-secondary text-pretty">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}