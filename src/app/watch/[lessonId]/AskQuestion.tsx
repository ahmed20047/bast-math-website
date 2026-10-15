"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { askQuestionAction } from "./actions";

/** student asks a private question about this lesson */
export function AskQuestion({ lessonId }: { lessonId: string }) {
  const [error, formAction] = useActionState(askQuestionAction, null);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <h3 className="font-black">عندك سؤال في الدرس؟ اسأل المدرس 💬</h3>
      <input type="hidden" name="lessonId" value={lessonId} />
      <textarea
        name="question"
        required
        minLength={5}
        rows={3}
        placeholder="اكتب سؤالك بالتفصيل — وهيجيلك الرد في إشعار"
        className="w-full rounded-xl border border-border bg-card px-4 py-3 outline-none focus:border-primary"
      />
      {error && (
        <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
      )}
      <SubmitButton className="self-start">📨 إرسال السؤال</SubmitButton>
    </form>
  );
}
