"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadLessonPdfAction, deleteLessonPdfAction } from "../actions";

/** uploads / replaces / removes a lesson's PDF ملزمة */
export function PdfUpload({ lessonId, hasPdf }: { lessonId: string; hasPdf: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.set("lessonId", lessonId);
      formData.set("pdf", file);
      await uploadLessonPdfAction(formData);
      router.refresh();
    } catch {
      setError("الرفع فشل — جرّب تاني");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove() {
    if (!confirm("حذف الملزمة؟")) return;
    setLoading(true);
    await deleteLessonPdfAction(lessonId);
    router.refresh();
    setLoading(false);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <label
        className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-transform active:scale-95 ${
          hasPdf ? "bg-violet-500/10 text-violet-500" : "bg-violet-500/10 text-violet-500"
        }`}
      >
        📄 {loading ? "جاري الرفع..." : hasPdf ? "استبدال الملزمة" : "ملزمة PDF"}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
      </label>
      {hasPdf && (
        <button
          onClick={remove}
          disabled={loading}
          className="rounded-xl bg-red-500/10 px-3 py-2 text-xs font-bold text-red-500"
        >
          حذف الملزمة
        </button>
      )}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </span>
  );
}
