import { requireStudent } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatTime } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";
import {
  openThreadAction,
  studentReplyAction,
  closeThreadAction,
} from "./actions";

export const metadata = { title: "كلم المستر 💬 | بَسْط" };

const STATUS_INFO: Record<string, { label: string; cls: string; hint: string }> = {
  PENDING: {
    label: "⏳ مستنية موافقة المستر",
    cls: "bg-amber-500/10 text-amber-500",
    hint: "رسالتك وصلت — المستر هيراجعها ويوافق قبل ما المحادثة تتفتح.",
  },
  OPEN: {
    label: "🟢 المحادثة مفتوحة",
    cls: "bg-green-500/10 text-green-600 dark:text-green-400",
    hint: "",
  },
  REJECTED: {
    label: "تم الاطلاع",
    cls: "bg-border text-muted",
    hint: "المستر شاف رسالتك. لو محتاج حاجة تانية اكتب رسالة جديدة.",
  },
  CLOSED: {
    label: "منتهية ✅",
    cls: "bg-border text-muted",
    hint: "لو حصلت مشكلة جديدة، افتح محادثة جديدة.",
  },
};

export default async function SupportPage() {
  const student = await requireStudent();

  // the student's active thread + full history of closed ones
  const threads = await db.supportThread.findMany({
    where: { studentId: student.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  const active = threads.find((t) => t.status === "PENDING" || t.status === "OPEN");
  const past = threads.filter((t) => t !== active);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-black">كلم المستر 💬</h1>
      <p className="mt-2 text-muted">
        عندك سؤال أو شكوى أو حاجة مش واضحة؟ اكتبها هنا — المستر بيراجع الرسايل
        وبيوافق على المحادثة قبل ما تبدأ.
      </p>

      {/* active thread (pending or open) */}
      {active ? (
        <div className="card mt-6 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-black">{active.subject}</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_INFO[active.status].cls}`}>
              {STATUS_INFO[active.status].label}
            </span>
          </div>
          {STATUS_INFO[active.status].hint && (
            <p className="mt-1 text-sm text-muted">{STATUS_INFO[active.status].hint}</p>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {active.messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.sender === "student"
                    ? "self-end rounded-br-sm bg-primary text-primary-foreground"
                    : "self-start rounded-bl-sm bg-border"
                }`}
              >
                {m.body}
                <span className={`mt-1 block text-[10px] ${m.sender === "student" ? "text-primary-foreground/70" : "text-muted"}`}>
                  {m.sender === "student" ? "أنا" : "المستر"} · {formatTime(m.createdAt)}
                </span>
              </div>
            ))}
          </div>

          {active.status === "OPEN" && (
            <form action={studentReplyAction} className="mt-4 flex gap-2">
              <input type="hidden" name="threadId" value={active.id} />
              <input
                name="body"
                required
                maxLength={1000}
                placeholder="اكتب رسالتك…"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
              />
              <SubmitButton>إرسال</SubmitButton>
            </form>
          )}

          {active.status !== "CLOSED" && (
            <form action={closeThreadAction} className="mt-3">
              <input type="hidden" name="threadId" value={active.id} />
              <button className="text-xs text-muted underline hover:text-foreground">
                المشكلة اتحلت — اقفل المحادثة
              </button>
            </form>
          )}
        </div>
      ) : (
        /* no active thread — compose the first message */
        <form action={openThreadAction} className="card mt-6 flex flex-col gap-4 rounded-2xl p-5">
          <label className="flex flex-col gap-1.5 text-sm">
            الموضوع باختصار
            <input
              name="subject"
              required
              maxLength={120}
              placeholder="مثلاً: مشكلة في الدفع / سؤال في درس كذا"
              className="rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            رسالتك
            <textarea
              name="body"
              required
              maxLength={1000}
              rows={4}
              placeholder="اكتب سؤالك أو شكوتك بالتفصيل…"
              className="resize-none rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
            />
          </label>
          <SubmitButton className="self-start">📩 ابعت للمستر</SubmitButton>
        </form>
      )}

      {/* past threads */}
      {past.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-black text-muted">محادثات سابقة</h2>
          <div className="mt-3 flex flex-col gap-2">
            {past.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-sm">
                <span className="truncate font-bold">{t.subject}</span>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_INFO[t.status]?.cls ?? ""}`}>
                  {STATUS_INFO[t.status]?.label ?? t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
