import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { PrintButton } from "@/components/PrintButton";

export const instant = false;

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ gradeSlug: string }>;
}) {
  const student = await requireStudent();
  const { gradeSlug } = await params;

  const grade = await db.grade.findUnique({
    where: { slug: gradeSlug },
    include: { lessons: true },
  });
  if (!grade || grade.lessons.length === 0) notFound();

  // earned it: watched every lesson in the grade (with an active or past FULL sub)
  const sub = await db.subscription.findFirst({
    where: { studentId: student.id, gradeId: grade.id, type: "FULL" },
  });
  const watched = await db.lessonView.count({
    where: { studentId: student.id, lessonId: { in: grade.lessons.map((l) => l.id) } },
  });

  const eligible = sub && watched >= grade.lessons.length;

  if (!eligible) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-5xl">🏆</p>
        <h1 className="mt-4 text-2xl font-black">الشهادة لسه مش جاهزة</h1>
        <p className="mt-2 text-muted">
          شاهدت {watched} من {grade.lessons.length} درس في {grade.name} —
          كمّل كل الدروس وخد شهادتك باسمك!
        </p>
        <Link
          href={`/grades/${grade.slug}`}
          className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
        >
          كمّل الدروس
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-4 flex justify-center print:hidden">
        <PrintButton />
      </div>

      {/* the certificate — A4-landscape feel */}
      <div className="animate-fade-up relative overflow-hidden rounded-3xl border-8 border-double border-primary bg-card p-10 text-center shadow-2xl print:border-4 print:shadow-none">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden />

        <p className="text-4xl font-black text-primary">بَسْط</p>
        <p className="mt-1 text-sm text-muted">منصة دروس الرياضيات</p>

        <p className="mt-8 text-lg font-bold">شهادة إتمام</p>
        <div className="mx-auto mt-6 h-px w-40 bg-border" />

        <p className="mt-6 text-muted">تشهد المنصة بأن الطالب/الطالبة</p>
        <p className="mt-2 text-4xl font-black">{student.name}</p>

        <p className="mt-6 text-muted">
          قد أتمّ بنجاح جميع دروس <b className="text-foreground">{grade.name}</b>
        </p>
        <p className="mt-1 text-muted">وقد شاهد {grade.lessons.length} درس كاملاً على المنصة</p>

        <div className="mt-10 flex items-end justify-between text-sm">
          <div className="text-start">
            <p className="text-muted">تاريخ الإتمام</p>
            <p className="font-bold">{formatDate(new Date())}</p>
          </div>
          <span className="animate-float text-5xl">🏆</span>
          <div className="text-end">
            <p className="text-muted">إدارة المنصة</p>
            <p className="font-bold text-primary">بَسْط ✒️</p>
          </div>
        </div>
      </div>
    </div>
  );
}
