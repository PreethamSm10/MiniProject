import { Shield, Clock, RotateCcw, FileCheck, Lock, Handshake, } from "lucide-react";
const BENEFITS = [
    {
        icon: Shield,
        title: "100% Upfront Escrow",
        description: "Client deposits full milestone amount before work starts. Funds held securely until you approve delivery. No partial holds, no payment delays.",
    },
    {
        icon: Clock,
        title: "7-Day Auto-Approve Timer",
        description: "Client goes silent? Milestone auto-approves after 7 days. You get paid automatically. No chasing, no awkward follow-ups.",
    },
    {
        icon: RotateCcw,
        title: "Capped Revisions (2 Rounds)",
        description: "Scope creep protection built in. Two revision rounds per milestone included. Additional rounds require new milestone agreement.",
    },
    {
        icon: FileCheck,
        title: "Immutable Dispute Log",
        description: "Every action timestamped on-chain. Delivery, approvals, revisions, disputes tamper-proof audit trail. Evidence that stands up.",
    },
    {
        icon: Lock,
        title: "Mutual Termination",
        description: "Either party can exit anytime. Funds split per agreed terms. No lock-in, no penalty clauses, no hostage situations.",
    },
    {
        icon: Handshake,
        title: "2% Platform Fee",
        description: "Flat 2% on released funds. No hidden fees, no subscription, no percentage of project value. Compare to 10-20% on marketplaces.",
    },
];
export function Benefits() {
    return (<section id="benefits" className="section bg-paypact-bg-base" aria-labelledby="benefits-heading">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="benefits-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4 scroll-reveal">
            Built for how freelancers actually work
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty scroll-reveal" style={{ animationDelay: '100ms' }}>
            Every feature exists because we've been there. Late payments. Scope creep. Ghosting clients.
            PayPact solves the problems that keep freelancers awake at night.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" role="list" aria-label="Benefits">
          {BENEFITS.map((benefit, index) => (<article key={benefit.title} className="card interactive p-6 scroll-reveal group" style={{ animationDelay: `${200 + index * 100}ms` }} role="listitem">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ease-paypact" aria-hidden="true">
                  <benefit.icon className="h-6 w-6"/>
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
            </article>))}
        </div>
      </div>
    </section>);
}
