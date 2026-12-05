import * as React from "react";
import { useInView } from "framer-motion";
import { cn } from "../../lib/utils";

interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delay?: number;
  once?: boolean;
  margin?: `${number}px` | `${number}px ${number}px` | `${number}px ${number}px ${number}px` | `${number}px ${number}px ${number}px ${number}px`;
}

export function ScrollReveal({
  children,
  delay = 0,
  once = true,
  margin = "-100px",
  className,
  style,
  ...props
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin });

  return (
    <div
      ref={ref}
      className={cn(
        "scroll-reveal",
        isInView && "is-visible",
        className
      )}
      style={{
        transitionDelay: `${delay}ms`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}