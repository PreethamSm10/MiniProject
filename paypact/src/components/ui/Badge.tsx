import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md" | "lg";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    const variants = {
      default:
        "bg-paypact-bg-overlay text-paypact-text-secondary border border-paypact-bg-border",
      success:
        "bg-paypact-accent-muted text-paypact-accent-primary",
      warning:
        "bg-[rgba(245,158,11,0.15)] text-paypact-status-warning",
      error:
        "bg-[rgba(239,68,68,0.15)] text-paypact-status-error",
      info:
        "bg-[rgba(59,130,246,0.15)] text-paypact-status-info",
    };

    const sizes = {
      sm: "px-2 py-0.5 text-caption-2",
      md: "px-2.5 py-1 text-caption-1",
      lg: "px-3 py-1.5 text-body-3",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-medium",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);
Badge.displayName = "Badge";

export { Badge };