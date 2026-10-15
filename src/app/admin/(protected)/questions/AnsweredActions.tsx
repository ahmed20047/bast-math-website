"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateAnswerAction, deleteQuestionAdminAction } from "./actions";

/** edit / delete controls for an answered question */
export function AnsweredActions({
  questionId,
  answer,
}: {
  questionId: string;
  answer: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!confirm("مسح السؤال والرد نهائياً؟")) return;
    setPending(true);
    await deleteQuestionAdminAction(questionId);
    router.refresh();
    setPending(false);
  }

  if (editing) {
    return (
      <form action={updateAnswerAction} className="mt-3 flex flex-wrap gap-2">
        <input type="hidden" name="questionId" value={questionId} />
        <textarea
          name="answer"
          required
          rows={3}
          defaultValue={answer}
          className="min-w-64 flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="flex flex-col gap-2">
          <button
            disabled={pending}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            💾 حفظ التعديل
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-xl bg-muted/10 px-4 py-2 text-sm text-muted"
          >
            إلغاء
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-2 flex gap-3 text-xs">
      <button
        onClick={() => setEditing(true)}
        className="rounded-lg bg-primary/10 px-3 py-1.5 font-bold text-primary"
      >
        ✏️ تعديل الرد
      </button>
      <button
        onClick={remove}
        disabled={pending}
        className="rounded-lg bg-red-500/10 px-3 py-1.5 font-bold text-red-500 disabled:opacity-50"
      >
        🗑 حذف السؤال
      </button>
    </div>
  );
}
