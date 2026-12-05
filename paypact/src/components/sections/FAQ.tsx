import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const FAQS = [
  {
    question: "How are projects organized?",
    answer:
      "A project is divided into milestones. Each milestone can define its deliverable, amount, due date, and review terms.",
  },
  {
    question: "What happens after work is submitted?",
    answer:
      "The client can approve the milestone or request a revision during the review window. If there is no response within seven days, the milestone is set to auto-approve.",
  },
  {
    question: "How many revision rounds are included?",
    answer:
      "Each milestone includes up to two revision rounds. The agreed scope and revision terms are visible in the project.",
  },
  {
    question: "How is the platform fee calculated?",
    answer:
      "The platform fee is 2% of the amount released for an approved milestone. There is no monthly subscription.",
  },
  {
    question: "What if the scope changes?",
    answer:
      "Record the change and agree on updated deliverables, timing, and amount with the other party before continuing.",
  },
  {
    question: "Can I raise a dispute?",
    answer:
      "Use the dispute form to record the project and describe the issue. Keep relevant milestone details and delivery notes available.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="section bg-paypact-bg-base"
      aria-labelledby="faq-heading"
    >
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="faq-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4">
            Common questions
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty">
            The project terms, review steps, and fees in plain language.
          </p>
        </div>

        <div
          className="max-w-3xl mx-auto space-y-4"
          role="list"
          aria-label="Frequently asked questions"
        >
          {FAQS.map((faq, index) => (
            <article
              key={faq.question}
              className="card overflow-hidden"
              role="listitem"
            >
              <button
                id={`faq-question-${index}`}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paypact-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paypact-bg-base"
                onClick={() => toggle(index)}
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <span className="text-heading-6 text-paypact-text-primary text-balance pr-8">
                  {faq.question}
                </span>
                <div className="flex-shrink-0" aria-hidden="true">
                  {openIndex === index ? (
                    <ChevronUp className="h-5 w-5 text-paypact-accent-primary transition-transform duration-300 ease-paypact" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-paypact-text-muted transition-transform duration-300 ease-paypact" />
                  )}
                </div>
              </button>

              <div
                id={`faq-answer-${index}`}
                role="region"
                aria-labelledby={`faq-question-${index}`}
                className="overflow-hidden transition-all duration-300 ease-paypact"
                style={{
                  maxHeight: openIndex === index ? "500px" : "0",
                  opacity: openIndex === index ? 1 : 0,
                  paddingBottom: openIndex === index ? "var(--spacing-32px)" : "0",
                }}
              >
                <div className="px-6 text-body-3 text-paypact-text-secondary text-pretty leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-body-3 text-paypact-text-muted mb-4">
            Didn't find your answer?
          </p>
          <a
            href="mailto:support@paypact.in"
            className="text-body-3 text-paypact-accent-primary hover:underline font-medium"
          >
            Email support@paypact.in →
          </a>
        </div>
      </div>
    </section>
  );
}