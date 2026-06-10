import { type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-foreground text-background hover:bg-foreground/90 focus:ring-foreground/30",
  secondary:
    "bg-muted text-foreground hover:bg-muted/80 focus:ring-foreground/20",
  outline:
    "border border-foreground/20 text-foreground bg-background hover:bg-foreground/5 focus:ring-foreground/20",
  danger:
    "bg-destructive text-white hover:bg-destructive/90 focus:ring-destructive/30",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground focus:ring-foreground/20",
};

const sizes: Record<Size, string> = {
  sm: "px-4 h-8 text-xs rounded-full",
  md: "px-5 py-2 text-sm rounded-full",
  lg: "px-8 h-14 text-base rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
