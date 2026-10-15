import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { canWatch } from "@/lib/access";
import { getStudent } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { VideoWatermark } from "@/components/VideoWatermark";
import { AskQuestion } from "./AskQuestion";
import { awardPoints } from "@/lib/points";

// access-checked player — always renders at request time
export const instant = false;

export default async function WatchPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { grade: true, quiz: { include: { _count: { select: { questions: true } } } } },
  });
  if (!lesson) notFound();

  // lesson without a video yet — show a friendly screen instead of 404
  if (!lesson.youtubeId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="animate-float text-6xl">🎬</p>
        <h1 className="mt-4 text-2xl font-black">فيديو الدرس لسه بيتجهز!</h1>
        <p className="mt-2 text-muted">{lesson.title} — {lesson.grade.name}</p>
        {lesson.quiz && (
          <Link
            href={`/quiz/${lesson.id}`}
            className="mt-6 inline-block rounded-xl bg-amber-500 px-6 py-3 font-bold text-white transition-transform hover:scale-105 active:scale-95"
          >
            📝 بس الاختبار جاهز — ابدأه دلوقتي!
          </Link>
        )}
        <div className="mt-6">
          <Link href={`/grades/${lesson.grade.slug}`} className="text-sm text-muted hover:text-primary">
            → رجوع لدروس {lesson.grade.name}
          </Link>
        </div>
      </div>
    );
  }

  const student = await getStudent();
  const access = await canWatch(student, lesson);

  // count real views only — locked/preview screens don't record
  if (access.canWatch && student && access.reason !== "preview") {
    const createdView = await db.lessonView.upsert({
      where: { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } },
      update: {
        viewCount: { increment: 1 },
        lastWatchedAt: new Date(),
      },
      create: { studentId: student.id, lessonId: lesson.id },
    });
    // first time watching this lesson → +2 نقاط
    if (createdView.viewCount === 1) {
      const { awardPoints } = await import("@/lib/points");
      await awardPoints(student.id, 2, `watch:${lesson.id}`);
    }
  }

  // locked screen — youtubeId is never sent to the browser here
  if (!access.canWatch || !student) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-6xl">🔒</p>
        <h1 className="mt-4 text-2xl font-black">الدرس ده للمشتركين بس</h1>
        <p className="mt-2 text-muted">
          اشترك في {lesson.grade.name} لتشاهد كل الدروس والمراجعات
        </p>
        <Link
          href={`/grades/${lesson.grade.slug}/subscribe`}
          className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
        >
          اشترك الآن
        </Link>
      </div>
    );
  }

  const watermarkText = access.reason === "preview"
    ? "نسخة تجريبية — بَسْط"
    : `${student.name} • ${student.phone.slice(-4)}`;

  // Q&A: answered questions are public — pending ones show to their asker only
  const [answeredQuestions, myPendingQuestions] = await Promise.all([
    db.lessonQuestion.findMany({
      where: { lessonId: lesson.id, answer: { not: null } },
      include: { student: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    student
      ? db.lessonQuestion.findMany({
          where: { lessonId: lesson.id, studentId: student.id, answer: null },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  const fullSub = await db.subscription.findFirst({
    where: { studentId: student.id, gradeId: lesson.gradeId, type: "FULL", expiresAt: { gt: new Date() } },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href={`/grades/${lesson.grade.slug}`} className="text-sm text-muted hover:text-primary">
        → {lesson.grade.name}
      </Link>
      <h1 className="mt-3 text-2xl font-black">{lesson.title}</h1>
      {lesson.description && <p className="mt-2 text-muted">{lesson.description}</p>}

      <div data-player="1" className="relative mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}?rel=0&modestbranding=1`}
          className="absolute inset-0 h-full w-full"
          title={lesson.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        <VideoWatermark text={watermarkText} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>
          {access.reason === "preview"
            ? "🎯 دي نسخة تجريبية مجانية"
            : access.reason === "full"
              ? `اشتراك كامل — ساري حتى ${fullSub ? formatDate(fullSub.expiresAt) : ""}`
              : "اشتراك مراجعات فقط"}
        </span>
        <span>⚠️ تسجيل الدروس بدون إذن بيفضح اسمك ورقمك</span>
      </div>

      {/* lesson ملزمة PDF */}
      {lesson.pdfPath && access.canWatch && (
        <a
          href={`/api/lessons/${lesson.id}/pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="animate-fade-up mt-4 flex items-center justify-between rounded-2xl border border-violet-500/40 bg-violet-500/5 p-5 font-bold text-violet-600 transition-all hover:-translate-y-0.5 dark:text-violet-400"
        >
          <span>📄 ملزمة الدرس — ملخص وتمارين</span>
          <span className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-black text-white">تحميل ←</span>
        </a>
      )}

      {/* Q&A — answered questions public, pending ones private to their asker */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-6">
        <h3 className="font-black">أسئلة وإجابات الدرس ❓</h3>

        {answeredQuestions.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3">
            {answeredQuestions.map((q) => (
              <div key={q.id} className="rounded-xl bg-muted/5 p-4 text-sm">
                <p className="font-bold">
                  ❓ {q.question}
                  <span className="mr-2 text-xs font-normal text-muted">— {q.student.name}</span>
                </p>
                <p className="mt-2 rounded-lg bg-green-500/10 px-3 py-2">
                  <b className="text-green-600 dark:text-green-400">رد المدرس:</b> {q.answer}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">لسه مفيش أسئلة — كن أول من يسأل!</p>
        )}

        {/* my pending questions */}
        {myPendingQuestions.length > 0 && (
          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {myPendingQuestions.map((q) => (
              <div key={q.id} className="rounded-xl bg-amber-500/10 p-4 text-sm">
                <p className="font-bold">❓ {q.question}</p>
                <p className="mt-1 text-xs text-muted">⏳ سؤالك مستني رد المدرس — هيوصلك إشعار لما يرد</p>
              </div>
            ))}
          </div>
        )}

        {/* ask form: for logged-in students who can watch */}
        {student && access.reason !== "preview" ? (
          <div className="mt-5 border-t border-border pt-5">
            <AskQuestion lessonId={lesson.id} />
          </div>
        ) : (
          !student && (
            <p className="mt-5 border-t border-border pt-4 text-sm text-muted">
              <Link href="/login" className="font-bold text-primary">سجّل دخول</Link> واشترك عشان تسأل المدرس
            </p>
          )
        )}
      </div>

      {lesson.quiz && (
        <Link
          href={`/quiz/${lesson.id}`}
          className="animate-fade-up mt-4 flex items-center justify-between rounded-2xl border-2 border-amber-500/40 bg-amber-500/5 p-5 font-bold text-amber-600 transition-all hover:-translate-y-0.5 dark:text-amber-400"
        >
          <span>📝 جاهز للاختبار؟ {lesson.quiz._count.questions} أسئلة — اختبر نفسك واكسب نقاط!</span>
          <span className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-black text-white">ابدأ ←</span>
        </Link>
      )}
    </div>
  );
}
