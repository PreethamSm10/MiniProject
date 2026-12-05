import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return (
    <section
      id="final-cta"
      className="section bg-paypact-bg-elevated/50 relative overflow-hidden"
      aria-labelledby="final-cta-heading"
    >
      <div className="container relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h2
            id="final-cta-heading"
            className="text-heading-2 md:text-heading-1 text-balance mb-4"
          >
            Put the agreement in place before the first delivery.
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty mb-10">
            Set the scope, milestones, review window, and payment terms together.
          </p>

          <Button asChild variant="primary" size="lg" className="group w-full sm:w-auto">
            <Link to="/signup">
              Create your account
              <ArrowRight className="h-5 w-5 transition-transform duration-300 ease-paypact group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Button>

          <p className="mt-6 text-caption-1 text-paypact-text-muted">
            By continuing, you agree to our{" "}
            <a href="/terms" className="text-paypact-accent-primary hover:underline">Terms</a>
            {" "}and{" "}
            <a href="/privacy" className="text-paypact-accent-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </section>
  );
}