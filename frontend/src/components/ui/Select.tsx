import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ label, error, className, id, name, children, ...rest }, ref) {
    const selectId = id ?? name;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={selectId}
            className="text-sm font-medium text-foreground/80"
          >
            {label}
          </label>
        )}
        <select
          id={selectId}
          name={name}
          ref={ref}
          className={cn(
            "w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:ring-2",
            error
              ? "border-destructive focus:ring-destructive/30"
              : "border-foreground/20 focus:ring-foreground/20",
            className
          )}
          {...rest}
        >
          {children}
        </select>
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
    );
  }
);
