import { cn } from "../../lib/cn";

export type BadgeTone = "gray" | "green" | "yellow" | "red" | "blue" | "indigo";

const tones: Record<BadgeTone, string> = {
  gray: "bg-muted text-foreground/80",
  green: "bg-green-100 text-green-800",
  yellow: "bg-yellow-100 text-yellow-800",
  red: "bg-red-100 text-red-800",
  blue: "bg-blue-100 text-blue-800",
  indigo: "bg-foreground/10 text-foreground",
};

export function Badge({
  children,
  tone = "gray",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
