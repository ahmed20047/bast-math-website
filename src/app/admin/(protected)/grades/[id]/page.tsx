import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { upsertLessonAction, deleteLessonAction, deleteLessonPdfAction } from "../actions";
import { PdfUpload } from "./PdfUpload";

export default async function AdminLessonsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const grade = await db.grade.findUnique({
    where: { id },
    include: {
      lessons: {
        orderBy: { order: "asc" },
        include: { quiz: { include: { _count: { select: { questions: true } } } } },
      },
    },
  });
  if (!grade) notFound();

  const nextOrder = grade.lessons.length + 1;

  return (
    <div>
      <Link href="/admin/grades" className="text-sm text-muted hover:text-primary">
        → كل الصفوف
      </Link>
      <h1 className="mt-2 text-2xl font-black">دروس {grade.name}</h1>

      {/* add lesson */}
      <form
        action={upsertLessonAction}
        className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
      >
        <input type="hidden" name="gradeId" value={grade.id} />
        <label className="flex flex-col gap-1 text-sm">
          عنوان الدرس
          <input name="title" required className="admin-input" placeholder="الدرس الأول: الأعداد" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          لينك يوتيوب (أو الـ ID)
          <input name="youtube" dir="ltr" className="admin-input" placeholder="https://youtu.be/..." />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          الوصف (اختياري)
          <input name="description" className="admin-input" />
        </label>
        <label className="flex w-24 flex-col gap-1 text-sm">
          الترتيب
          <input name="order" type="number" min={1} required defaultValue={nextOrder} className="admin-input" />
        </label>
        <div className="flex items-end gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="isReview" /> درس مراجعة
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="isPreview" /> مجاني للجميع
          </label>
        </div>
        <button className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground sm:col-span-2">
          + إضافة الدرس
        </button>
      </form>

      {/* lessons list */}
      <div className="mt-8 flex flex-col gap-3">
        {grade.lessons.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش دروس — ضيف أول درس من فوق
          </p>
        )}
        {grade.lessons.map((lesson) => (
          <form
            key={lesson.id}
            action={upsertLessonAction}
            className="grid grid-cols-1 items-end gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[1fr_1fr_auto]"
          >
            <input type="hidden" name="id" value={lesson.id} />
            <input type="hidden" name="gradeId" value={grade.id} />
            <label className="flex flex-col gap-1 text-sm">
              العنوان
              <input name="title" required defaultValue={lesson.title} className="admin-input" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              لينك يوتيوب
              <input
                name="youtube"
                dir="ltr"
                defaultValue={lesson.youtubeId ? `https://youtu.be/${lesson.youtubeId}` : ""}
                className="admin-input"
              />
            </label>
            <input type="hidden" name="description" value={lesson.description ?? ""} />
            <div className="flex items-center gap-4 text-sm">
              <label className="flex w-16 flex-col gap-1">
                ترتيب
                <input
                  name="order"
                  type="number"
                  min={1}
                  required
                  defaultValue={lesson.order}
                  className="admin-input"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="isReview" defaultChecked={lesson.isReview} /> مراجعة
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="isPreview" defaultChecked={lesson.isPreview} /> مجاني
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
              <button className="rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary">
                حفظ
              </button>
              <button
                formAction={async () => {
                  "use server";
                  await deleteLessonAction(lesson.id);
                }}
                className="rounded-xl bg-red-500/10 px-4 py-2 text-sm font-bold text-red-500"
              >
                حذف
              </button>
              <Link
                href={`/admin/lessons/${lesson.id}/quiz`}
                className="rounded-xl bg-amber-500/10 px-4 py-2 text-sm font-bold text-amber-500"
              >
                📝 الاختبار {lesson.quiz ? `(${lesson.quiz._count.questions} سؤال)` : ""}
              </Link>
              <PdfUpload lessonId={lesson.id} hasPdf={!!lesson.pdfPath} />
              <span className="self-center text-xs text-muted">
                {lesson.youtubeId ? "✓ فيه فيديو" : "⚠️ من غير فيديو (هيظهر مقفول)"}
              </span>
            </div>
          </form>
        ))}
      </div>

      <style>{`.admin-input { width: 100%; border-radius: 0.75rem; border: 1px solid var(--border); background: var(--background); padding: 0.5rem 0.75rem; outline: none; } .admin-input:focus { border-color: var(--primary); }`}</style>
    </div>
  );
}
