import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export function Hero() {
  const [rotation, setRotation] = React.useState({ x: -8, y: -14 });
  const drag = React.useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, rx: rotation.x, ry: rotation.y };
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    setRotation({
      x: Math.max(-35, Math.min(35, drag.current.rx - dy * 0.32)),
      y: Math.max(-55, Math.min(55, drag.current.ry + dx * 0.32)),
    });
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    drag.current = null;
  }

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      aria-labelledby="hero-heading"
    >
      <div className="container relative z-10 grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1.08fr_.92fr]">
        <div className="relative z-10 max-w-3xl">
          <p className="mb-6 text-caption-1 font-semibold uppercase tracking-[0.18em] text-paypact-accent-primary">
            Milestone-based project payments
          </p>
          <h1
            id="hero-heading"
            className="text-heading-1 md:text-[clamp(3.6rem,7vw,6.6rem)] text-balance mb-6"
          >
            Fund the work.
            <span className="mt-2 block font-serif italic text-paypact-accent-primary">Release by milestone.</span>
          </h1>

          <p className="text-body-1 text-paypact-text-secondary max-w-2xl mb-10 text-pretty">
            Clients fund the project before work starts. Freelancers deliver against a written plan.
            Each approved milestone releases its funds, with the shared record kept clear.
          </p>

          <div className="flex flex-col sm:flex-row items-start gap-4 mb-8">
            <Button asChild variant="primary" size="lg" className="w-full sm:w-auto group">
              <Link to="/signup">
                Create your account
                <ArrowRight className="h-5 w-5 transition-transform duration-300 ease-paypact group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
              <Link to="/demo">
                See how it works
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-paypact-bg-border pt-5 text-caption-1 text-paypact-text-muted">
            <span>2% platform fee</span>
            <span aria-hidden="true">·</span>
            <span>7-day review window</span>
            <span aria-hidden="true">·</span>
            <span>2 revision rounds</span>
          </div>
        </div>

        <div className="relative z-10 flex min-h-[360px] items-center justify-center py-10 lg:min-h-[500px]">
          <div
            className="pp-hero-sculpture"
            role="img"
            aria-label="Interactive PayPact sculpture. Drag or use arrow keys to rotate."
            tabIndex={0}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") setRotation((value) => ({ ...value, y: value.y - 8 }));
              if (event.key === "ArrowRight") setRotation((value) => ({ ...value, y: value.y + 8 }));
              if (event.key === "ArrowUp") setRotation((value) => ({ ...value, x: value.x - 8 }));
              if (event.key === "ArrowDown") setRotation((value) => ({ ...value, x: value.x + 8 }));
            }}
            style={{
              transform: `perspective(900px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            }}
          >
            <span className="absolute inset-[16%] rounded-full border border-paypact-text-primary/10" />
            <span className="absolute left-1/2 top-1/2 h-px w-[80%] -translate-x-1/2 -translate-y-1/2 rotate-[18deg] bg-gradient-to-r from-transparent via-paypact-accent-primary/60 to-transparent" />
          </div>
          <p className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-paypact-text-muted">
            Drag or use arrow keys to rotate
          </p>
        </div>
      </div>
    </section>
  );
}