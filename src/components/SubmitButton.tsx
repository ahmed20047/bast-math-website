"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground transition-opacity disabled:opacity-50 ${className}`}
    >
      {pending ? "لحظة..." : children}
    </button>
  );
}
