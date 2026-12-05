import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "destructive";
  size?: "lg" | "sm" | "xsm" | "icon";
  loading?: boolean;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "lg",
      loading = false,
      asChild = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    const baseStyles =
      "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 ease-paypact rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paypact-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paypact-bg-base disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

    const variants = {
      primary:
        "bg-paypact-accent-primary text-paypact-text-inverse hover:bg-paypact-accent-hover h-10 px-3",
      secondary:
        "bg-transparent text-paypact-text-primary border border-paypact-bg-border hover:border-paypact-accent-primary hover:text-paypact-accent-primary h-10 px-3",
      ghost:
        "bg-transparent text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-elevated h-10 px-3",
      outline:
        "bg-transparent text-paypact-text-primary border border-paypact-bg-border hover:bg-paypact-bg-elevated h-10 px-3",
      destructive:
        "bg-paypact-status-error text-white hover:bg-red-600 h-10 px-3",
    };

    const sizes = {
      lg: "text-body-2",
      sm: "text-caption-1",
      xsm: "text-[10px]",
      icon: "h-10 w-10",
    };

    return (
      <Comp
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {asChild ? children : (
          <>
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
          </>
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button };