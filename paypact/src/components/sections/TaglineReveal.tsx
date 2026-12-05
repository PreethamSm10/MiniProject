import * as React from "react";
import { cn } from "@/lib/utils";
import { useInView } from "framer-motion";

const TAGLINE_LINES = [
  "Escrow that releases",
  "when work is done",
];

export function TaglineReveal() {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeWords, setActiveWords] = React.useState<Set<number>>(new Set());

  React.useEffect(() => {
    if (!isInView) return;

    const words = TAGLINE_LINES.join(" ").split(" ");
    let delay = 0;

    const timeouts = words.map((_, index) => {
      const timeout = setTimeout(() => {
        setActiveWords((prev) => new Set([...prev, index]));
      }, delay);
      delay += 80; // 80ms stagger per word
      return timeout;
    });

    return () => timeouts.forEach(clearTimeout);
  }, [isInView]);

  return (
    <section
      id="tagline-reveal"
      className="section bg-paypact-bg-base"
      aria-labelledby="tagline-heading"
      ref={ref}
    >
      <div className="container">
        <div className="max-w-4xl mx-auto text-center">
          <div
            className="space-y-8"
            role="heading"
            aria-level={2}
            id="tagline-heading"
          >
            {TAGLINE_LINES.map((line, lineIndex) => (
              <div
                key={line}
                className="flex flex-wrap items-center justify-center gap-2 min-h-[3rem]"
                style={{ minHeight: '3rem' }}
              >
                {line.split(" ").map((word, wordIndex) => {
                  const globalIndex =
                    TAGLINE_LINES
                      .slice(0, lineIndex)
                      .join(" ")
                      .split(" ").length + wordIndex;
                  const isActive = activeWords.has(globalIndex);

                  return (
                    <span
                      key={`${lineIndex}-${wordIndex}`}
                      className={cn(
                        "text-heading-2 md:text-heading-1 font-medium tracking-tight tagline-word transition-opacity duration-500 ease-paypact",
                        isActive && "is-active"
                      )}
                      style={{
                        opacity: isActive ? 1 : 0.3,
                        transitionDelay: `${globalIndex * 80}ms`,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Subtle accent line */}
          <div
            className="mt-12 w-24 h-px bg-gradient-to-r from-transparent via-paypact-accent-primary to-transparent mx-auto scroll-reveal"
            style={{ animationDelay: '800ms' }}
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}