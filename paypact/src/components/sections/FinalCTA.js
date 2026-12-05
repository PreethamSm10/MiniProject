import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Shield, CheckCircle } from "lucide-react";
export function FinalCTA() {
    return (<section id="final-cta" className="section bg-paypact-bg-elevated/50 relative overflow-hidden" aria-labelledby="final-cta-heading">
      {/* Subtle glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--color-paypact-accent-glow)_0%,_transparent_70%)] pointer-events-none" aria-hidden="true"/>

      <div className="container relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 id="final-cta-heading" className="text-heading-2 md:text-heading-1 text-balance mb-4 scroll-reveal">
            Stop chasing payments. Start shipping work.
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty mb-10 scroll-reveal" style={{ animationDelay: '100ms' }}>
            Join 2,400+ freelancers who get paid on time, every time. No credit card required.
          </p>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-10 scroll-reveal" style={{ animationDelay: '200ms' }} role="list" aria-label="Trust indicators">
            <div className="flex items-center gap-2 text-body-4 text-paypact-text-muted">
              <CheckCircle className="h-4 w-4 text-paypact-accent-primary" aria-hidden="true"/>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2 text-body-4 text-paypact-text-muted">
              <CheckCircle className="h-4 w-4 text-paypact-accent-primary" aria-hidden="true"/>
              <span>Setup in 2 minutes</span>
            </div>
            <div className="flex items-center gap-2 text-body-4 text-paypact-text-muted">
              <Shield className="h-4 w-4 text-paypact-accent-primary" aria-hidden="true"/>
              <span>SOC 2 certified</span>
            </div>
          </div>

          {/* Primary CTA */}
          <Link to="/signup" className="scroll-reveal" style={{ animationDelay: '300ms' }}>
            <Button variant="primary" size="lg" className="group w-full sm:w-auto">
              Start free escrow
              <ArrowRight className="h-5 w-5 transition-transform duration-300 ease-paypact group-hover:translate-x-1" aria-hidden="true"/>
            </Button>
          </Link>

          {/* Secondary text */}
          <p className="mt-6 text-caption-1 text-paypact-text-muted scroll-reveal" style={{ animationDelay: '400ms' }}>
            By continuing, you agree to our{" "}
            <a href="/terms" className="text-paypact-accent-primary hover:underline">Terms</a>
            {" "}and{" "}
            <a href="/privacy" className="text-paypact-accent-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </section>);
}
