import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { EtherealShadow } from "./ui/etheral-shadow";

interface AuthPageLayoutProps {
  children: ReactNode;
}

export function AuthPageLayout({ children }: AuthPageLayoutProps) {
  return (
    <div className="fixed inset-0 z-0">
      <EtherealShadow
        color="rgba(128, 128, 128, 1)"
        animation={{ scale: 100, speed: 90 }}
        noise={{ opacity: 1, scale: 1.2 }}
        sizing="fill"
        style={{ width: "100%", height: "100%" }}
      >
        {children}
      </EtherealShadow>
    </div>
  );
}

interface AuthFormPanelProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthFormPanel({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthFormPanelProps) {
  return (
    <div className="flex w-full flex-col gap-6 text-center">
      <div>
        <span className="mb-4 inline-flex items-center justify-center gap-3 font-mono text-xs uppercase tracking-widest text-black/70">
          <span className="h-px w-6 bg-black/30" />
          {eyebrow}
          <span className="h-px w-6 bg-black/30" />
        </span>
        <h1 className="font-display text-4xl tracking-tight text-black md:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-black/75">
          {description}
        </p>
      </div>

      <div className="auth-glass-panel">
        {children}
      </div>

      {footer}
    </div>
  );
}

export function AuthFooterLink({
  text,
  linkText,
  to,
}: {
  text: string;
  linkText: string;
  to: string;
}) {
  return (
    <p className="text-sm text-black/70">
      {text}{" "}
      <Link
        to={to}
        className="font-semibold text-black underline-offset-4 transition hover:text-black/85 hover:underline"
      >
        {linkText}
      </Link>
    </p>
  );
}
