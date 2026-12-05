import * as React from "react";
import { cn } from "../../lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-caption-1 text-paypact-text-secondary mb-1"
            id={`${inputId}-label`}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "input",
            "bg-paypact-bg-base border border-paypact-bg-border rounded-sm px-3 py-2 w-full text-body-2 text-paypact-text-primary placeholder-paypact-text-muted transition-all duration-300 ease-paypact",
            "hover:border-paypact-bg-border-hover focus:border-paypact-accent-primary focus:box-shadow\\(0 0 0 3px rgba\\(16, 185, 129, 0.2\\)\\)",
            error && "border-paypact-status-error focus:border-paypact-status-error focus:box-shadow\\(0 0 0 3px rgba\\(239, 68, 68, 0.2\\)\\)",
            className
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={
            error ? errorId : helperText ? helperId : undefined
          }
          {...props}
        />
        {error && (
          <p id={errorId} className="text-caption-2 text-paypact-status-error mt-1" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="text-caption-2 text-paypact-text-muted mt-1">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };