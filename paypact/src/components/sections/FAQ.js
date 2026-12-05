import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
const FAQS = [
    {
        question: "How does the 7-day auto-approve timer work?",
        answer: "When you submit work, the client has 7 days to review and approve or request revisions. If they take no action, the milestone auto-approves and funds release to you automatically. You can customize this to 14 or 30 days per milestone.",
    },
    {
        question: "What happens if a client disputes my work?",
        answer: "Either party can raise a dispute. Both sides submit evidence (deliverables, chat logs, timestamps). Our resolution team reviews the immutable audit log and decides within 48 hours. The losing party pays a ₹500 dispute fee.",
    },
    {
        question: "Can I use PayPact for international clients?",
        answer: "Yes. PayPact supports INR, USD, EUR, and GBP. International payments settle via Wise integration with mid-market FX rates. The 2% fee applies regardless of currency.",
    },
    {
        question: "What are the revision rounds?",
        answer: "Each milestone includes 2 revision rounds. A revision round = client requests changes, you resubmit. Additional rounds require creating a new milestone with fresh escrow. This prevents infinite scope creep.",
    },
    {
        question: "How do I withdraw my earnings?",
        answer: "Funds release to your PayPact balance on approval/auto-approve. Withdraw to Indian bank account (UPI/IMPS/NEFT) same business day. International withdrawals via Wise take 1-2 business days. No minimum withdrawal amount.",
    },
    {
        question: "Is there a subscription or monthly fee?",
        answer: "No. PayPact charges 2% only when funds release from escrow. No setup fee, no monthly subscription, no hidden charges. Compare to 10-20% on Upwork/Fiverr plus their payment processing fees.",
    },
    {
        question: "What happens if a client disappears mid-project?",
        answer: "The 7-day auto-approve protects you. If client ghosts after you submit, funds auto-release. If they ghost before you submit, you can mutually terminate and split escrow per agreed terms. No hostage situations.",
    },
    {
        question: "How is PayPact different from a payment gateway?",
        answer: "Payment gateways (Razorpay, Stripe) only process payments. PayPact is escrow infrastructure: holds funds, enforces timelines, manages revisions, resolves disputes, provides audit logs. It's a contract layer, not just a pipe.",
    },
    {
        question: "Can I integrate PayPact with my existing workflow?",
        answer: "Yes. We have a REST API, webhooks, and a VS Code extension. Connect your project management (Linear, Jira), git (GitHub, GitLab), and communication (Slack, Discord) tools. Docs at docs.paypact.in.",
    },
    {
        question: "Is my data secure?",
        answer: "Bank-grade AES-256 encryption at rest, TLS 1.3 in transit. SOC 2 Type II certified. Data hosted in India (Mumbai) per RBI guidelines. We never sell your data. Security page has full details and penetration test reports.",
    },
    {
        question: "What if PayPact shuts down?",
        answer: "Escrow funds are held in a segregated trust account with our banking partner (Yes Bank), not PayPact's operating account. If PayPact ceases operations, funds return to rightful owners per the trust deed. Your money is never at risk.",
    },
    {
        question: "Do you offer team/agency plans?",
        answer: "Yes. Team plans (5+ seats) get volume pricing at 1.5%, shared workspaces, centralized billing, and admin controls. Agency plans include white-label client portals. Contact sales for custom pricing.",
    },
];
export function FAQ() {
    const [openIndex, setOpenIndex] = React.useState(0);
    const toggle = (index) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };
    return (<section id="faq" className="section bg-paypact-bg-base" aria-labelledby="faq-heading">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="faq-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4 scroll-reveal">
            Questions freelancers ask
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty scroll-reveal" style={{ animationDelay: '100ms' }}>
            Straight answers. No marketing fluff.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4" role="list" aria-label="Frequently asked questions">
          {FAQS.map((faq, index) => (<article key={faq.question} className="card overflow-hidden scroll-reveal" style={{ animationDelay: `${200 + index * 50}ms` }} role="listitem">
              <button className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paypact-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paypact-bg-base" onClick={() => toggle(index)} aria-expanded={openIndex === index} aria-controls={`faq-answer-${index}`}>
                <span className="text-heading-6 text-paypact-text-primary text-balance pr-8">
                  {faq.question}
                </span>
                <div className="flex-shrink-0" aria-hidden="true">
                  {openIndex === index ? (<ChevronUp className="h-5 w-5 text-paypact-accent-primary transition-transform duration-300 ease-paypact"/>) : (<ChevronDown className="h-5 w-5 text-paypact-text-muted transition-transform duration-300 ease-paypact"/>)}
                </div>
              </button>

              <div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`} className="overflow-hidden transition-all duration-300 ease-paypact" style={{
                maxHeight: openIndex === index ? "500px" : "0",
                opacity: openIndex === index ? 1 : 0,
                paddingBottom: openIndex === index ? "var(--spacing-32px)" : "0",
            }}>
                <div className="px-6 text-body-3 text-paypact-text-secondary text-pretty leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </article>))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center scroll-reveal" style={{ animationDelay: '400ms' }}>
          <p className="text-body-3 text-paypact-text-muted mb-4">
            Didn't find your answer?
          </p>
          <a href="mailto:support@paypact.in" className="text-body-3 text-paypact-accent-primary hover:underline font-medium">
            Email support@paypact.in →
          </a>
        </div>
      </div>
    </section>);
}
