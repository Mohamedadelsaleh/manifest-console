"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function SubmitButton({
  children,
  variant = "primary",
  pendingLabel,
  className = "",
}: {
  children: ReactNode;
  variant?: "primary" | "quiet" | "danger";
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const base =
    "focus-ring inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors disabled:opacity-60";
  const tone =
    variant === "primary"
      ? "bg-accent text-accent-ink hover:brightness-105"
      : variant === "danger"
        ? "border border-line text-bad hover:border-bad"
        : "border border-line text-ink hover:border-line-strong";
  return (
    <button type="submit" disabled={pending} className={`${base} ${tone} ${className}`}>
      {pending ? (pendingLabel ?? "Working…") : children}
    </button>
  );
}
