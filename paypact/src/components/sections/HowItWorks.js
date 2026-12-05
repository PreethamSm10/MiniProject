import * as React from "react";
import { PlusCircle, Send, CheckCircle2, RotateCcw, DollarSign, Shield, Clock, MessageSquare, } from "lucide-react";
const STEPS = [
    {
        number: "01",
        icon: PlusCircle,
        title: "Create milestone",
        description: "Define deliverables, due date, and revision limit (2 rounds). Client deposits 100% upfront into escrow. Funds visible to both parties.",
        details: [
            "Set clear acceptance criteria",
            "Choose 7/14/30 day auto-approve",
            "Attach reference files",
        ],
    },
    {
        number: "02",
        icon: Send,
        title: "Submit work",
        description: "Deliver when ready. Client has 7 days to review. Auto-approves if no action. You get notified at every stage.",
        details: [
            "One-click submission with files",
            "Client sees preview before downloading",
            "Revision requests tracked automatically",
        ],
    },
    {
        number: "03",
        icon: CheckCircle2,
        title: "Get paid",
        description: "Funds release instantly on approval or auto-approve. 2% fee deducted. Withdraw to bank/UPI same day. Dispute protection included.",
        details: [
            "Instant settlement on approval",
            "Same-day bank/UPI withdrawal",
            "Dispute resolution in 48 hours",
        ],
    },
];
const FEATURES = [
    { icon: Shield, label: "Bank-grade encryption" },
    { icon: Clock, label: "7-day auto-approve" },
    { icon: RotateCcw, label: "2 revision rounds" },
    { icon: DollarSign, label: "2% flat fee" },
    { icon: MessageSquare, label: "In-app chat" },
];
export function HowItWorks() {
    return (<section id="how-it-works" className="section bg-paypact-bg-elevated/50" aria-labelledby="how-it-works-heading">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="how-it-works-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4 scroll-reveal">
            Three steps to guaranteed payment
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty scroll-reveal" style={{ animationDelay: '100ms' }}>
            No complex workflows. No hidden terms. Just escrow that works.
          </p>
        </div>

        {/* Steps */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connecting line */}
          <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-paypact-bg-border hidden md:block" aria-hidden="true"/>

          <div className="space-y-16" role="list" aria-label="How it works steps">
            {STEPS.map((step, index) => (<article key={step.number} className="relative flex gap-6 md:gap-10 scroll-reveal group" style={{ animationDelay: `${200 + index * 200}ms` }} role="listitem">
                {/* Step number + icon */}
                <div className="relative flex-shrink-0 w-20 md:w-24 z-10">
                  <div className="flex flex-col items-center">
                    <span className="text-title-5 font-mono text-paypact-text-muted mb-3">
                      {step.number}
                    </span>
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-paypact-bg-base border border-paypact-bg-border flex items-center justify-center group-hover:border-paypact-accent-primary group-hover:bg-paypact-accent-muted transition-all duration-300 ease-paypact" aria-hidden="true">
                      <step.icon className="h-8 w-8 md:h-10 md:w-10 text-paypact-accent-primary"/>
                    </div>
                  </div>
                  {/* Dot on line */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-paypact-accent-primary border-4 border-paypact-bg-elevated hidden md:block" aria-hidden="true"/>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-2">
                  <h3 className="text-heading-4 text-paypact-text-primary mb-3">
                    {step.title}
                  </h3>
                  <p className="text-body-3 text-paypact-text-secondary mb-4 text-pretty">
                    {step.description}
                  </p>
                  <div className="flex flex-wrap gap-2" role="list" aria-label={`${step.title} details`}>
                    {step.details.map((detail) => (<span key={detail} className="badge bg-paypact-bg-base border-paypact-bg-border-hover text-paypact-text-secondary" role="listitem">
                        {detail}
                      </span>))}
                  </div>
                </div>
              </article>))}
          </div>
        </div>

        {/* Feature highlights */}
        <div className="mt-24">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {FEATURES.map((feature) => (<div key={feature.label} className="flex items-center gap-2 text-body-3 text-paypact-text-muted group">
                <feature.icon className="h-5 w-5 text-paypact-accent-primary group-hover:scale-110 transition-transform duration-300 ease-paypact" aria-hidden="true"/>
                <span className="group-hover:text-paypact-text-secondary transition-colors duration-300 ease-paypact">
                  {feature.label}
                </span>
              </div>))}
          </div>
        </div>
      </div>
    </section>);
}
