"use client";

import { useActionState } from "react";
import { adminLoginAction } from "./actions";
import { SubmitButton } from "@/components/SubmitButton";

export default function AdminLoginPage() {
  const [error, formAction] = useActionState(adminLoginAction, null);

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <form action={formAction} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-8">
        <h1 className="text-center text-2xl font-black">لوحة الإدارة</h1>
        <label className="flex flex-col gap-1.5 text-sm">
          كلمة السر
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
            placeholder="كلمة سر الإدارة"
          />
        </label>
        {error && (
          <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
        )}
        <SubmitButton className="w-full">دخول</SubmitButton>
      </form>
    </div>
  );
}
