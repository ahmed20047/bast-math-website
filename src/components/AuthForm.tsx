"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "./SubmitButton";

type Action = (prev: string | null, formData: FormData) => Promise<string | null | never>;

const inputClass =
  "w-full rounded-xl border border-border bg-card px-4 py-2.5 outline-none focus:border-primary";

export function AuthForm({
  mode,
  action,
  next,
  ref_,
}: {
  mode: "login" | "signup";
  action: Action;
  next?: string;
  ref_?: string;
}) {
  const [error, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-center text-2xl font-black">
        {mode === "login" ? "تسجيل الدخول" : "حساب جديد"}
      </h1>

      {mode === "signup" && (
        <label className="flex flex-col gap-1.5 text-sm">
          الاسم
          <input name="name" required minLength={2} className={inputClass} placeholder="اسمك بالكامل" />
        </label>
      )}

      <label className="flex flex-col gap-1.5 text-sm">
        رقم الهاتف
        <input
          name="phone"
          required
          dir="ltr"
          inputMode="numeric"
          maxLength={11}
          className={inputClass}
          placeholder="01xxxxxxxxx"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        كلمة السر
        <input
          name="password"
          type="password"
          required
          minLength={6}
          className={inputClass}
          placeholder="6 حروف على الأقل"
        />
      </label>

      {error && (
        <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
      )}

      <SubmitButton className="w-full">
        {mode === "login" ? "دخول" : "إنشاء الحساب"}
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            مش عندك حساب؟{" "}
            <Link href="/signup" className="font-bold text-primary">
              اعمل واحد
            </Link>
          </>
        ) : (
          <>
            عندك حساب؟{" "}
            <Link href="/login" className="font-bold text-primary">
              سجّل دخول
            </Link>
          </>
        )}
      </p>

      {next && <input type="hidden" name="next" value={next} />}
      {ref_ && <input type="hidden" name="ref" value={ref_} />}
    </form>
  );
}
