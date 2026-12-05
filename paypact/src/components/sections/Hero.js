import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Shield, Clock, Users, CheckCircle } from "lucide-react";
const METRICS = [
    { icon: Users, label: "2,400+", description: "Freelancers protected" },
    { icon: Shield, label: "2%", description: "Platform fee (vs 10-20%)" },
    { icon: Clock, label: "7-day", description: "Auto-approve timer" },
    { icon: CheckCircle, label: "2 rounds", description: "Capped revisions" },
];
const TRUST_LOGOS = [
    "ZenoPay",
    "Velox Labs",
    "Aether Finance",
    "Nimbus Tech",
    "Quasar Systems",
];
export function Hero() {
    return (<section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16" aria-labelledby="hero-heading">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--color-paypact-accent-glow)_0%,_transparent_70%)] pointer-events-none" aria-hidden="true"/>

      <div className="container relative z-10 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paypact-accent-muted border border-paypact-accent-primary/30 mb-8 scroll-reveal" style={{ animationDelay: '100ms' }}>
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-paypact-accent-primary opacity-75"/>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-paypact-accent-primary"/>
            </span>
            <span className="text-caption-1 text-paypact-accent-primary font-medium">
              Now in public beta — Join 2,400+ freelancers
            </span>
          </div>

          {/* Headline */}
          <h1 id="hero-heading" className="text-heading-1 md:text-[clamp(3rem,8vw,5rem)] hero-gradient text-balance mb-6 scroll-reveal" style={{ animationDelay: '200ms' }}>
            Pay the work,<br />
            <span className="block">not the word</span>
          </h1>

          {/* Subheadline */}
          <p className="text-body-1 text-paypact-text-secondary max-w-2xl mx-auto mb-10 text-pretty scroll-reveal" style={{ animationDelay: '300ms' }}>
            Escrow that releases when work is done. 100% upfront commitment.
            7-day auto-approve timer. 2% fee. No ghosting. No scope disputes.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 scroll-reveal" style={{ animationDelay: '400ms' }}>
            <Link to="/signup">
              <Button variant="primary" size="lg" className="w-full sm:w-auto group">
                Start free escrow
                <ArrowRight className="h-5 w-5 transition-transform duration-300 ease-paypact group-hover:translate-x-1" aria-hidden="true"/>
              </Button>
            </Link>
            <Link to="/demo">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                See how it works
              </Button>
            </Link>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 scroll-reveal" style={{ animationDelay: '500ms' }} role="list" aria-label="Key metrics">
            {METRICS.map((metric, index) => (<div key={metric.label} className="card p-4 md:p-6 text-center group" style={{ animationDelay: `${600 + index * 100}ms` }} role="listitem">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <metric.icon className="h-5 w-5 text-paypact-accent-primary" aria-hidden="true"/>
                </div>
                <div className="text-heading-3 font-mono text-paypact-text-primary mb-1">
                  {metric.label}
                </div>
                <div className="text-caption-1 text-paypact-text-muted">
                  {metric.description}
                </div>
              </div>))}
          </div>

          {/* Trust logos */}
          <div className="mt-16 scroll-reveal" style={{ animationDelay: '700ms' }}>
            <p className="text-caption-2 text-paypact-text-muted mb-4 tracking-wider uppercase">
              Trusted by teams at
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60 hover:opacity-100 transition-opacity duration-500 ease-paypact">
              {TRUST_LOGOS.map((logo) => (<span key={logo} className="text-title-2 text-paypact-text-muted font-medium">
                  {logo}
                </span>))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce scroll-reveal" style={{ animationDelay: '1000ms' }} aria-hidden="true">
        <svg className="h-6 w-6 text-paypact-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
        </svg>
      </div>
    </section>);
}
