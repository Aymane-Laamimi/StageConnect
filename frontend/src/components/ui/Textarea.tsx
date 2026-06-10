import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ label, error, className, id, name, ...rest }, ref) {
    const textareaId = id ?? name;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-foreground/80"
          >
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          name={name}
          ref={ref}
          className={cn(
            "w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:ring-2",
            error
              ? "border-destructive focus:ring-destructive/30"
              : "border-foreground/20 focus:ring-foreground/20",
            className
          )}
          {...rest}
        />
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
    );
  }
);
