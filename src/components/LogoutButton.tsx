"use client";

import { logoutAction } from "@/app/(auth)/actions";
import { useFormStatus } from "react-dom";

function Inner() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="text-sm text-muted hover:text-red-500 disabled:opacity-50"
    >
      خروج
    </button>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Inner />
    </form>
  );
}
