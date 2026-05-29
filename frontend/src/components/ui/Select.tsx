import { forwardRef, type SelectHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ label, error, className, id, name, children, ...rest }, ref) {
    const fieldId = id ?? name;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={fieldId}
            className="text-sm font-medium text-slate-700"
          >
            {label}
          </label>
        )}
        <select
          id={fieldId}
          name={name}
          ref={ref}
          className={cn(
            "w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:ring-2",
            error
              ? "border-red-400 focus:ring-red-300"
              : "border-slate-300 focus:ring-indigo-300",
            className
          )}
          {...rest}
        >
          {children}
        </select>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    );
  }
);
