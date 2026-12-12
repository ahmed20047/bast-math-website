import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { formatTime } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { SubmitButton } from "@/components/SubmitButton";
import {
  acceptThreadAction,
  rejectThreadAction,
  staffReplyAction,
  staffCloseThreadAction,
} from "./actions";

export default async function AdminSupportPage() {
  await requireStaff();

  const threads = await db.supportThread.findMany({
    include: {
      student: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    take: 50,
  });

  const pending = threads.filter((t) => t.status === "PENDING");
  const open = threads.filter((t) => t.status === "OPEN");
  const done = threads.filter((t) => t.status === "REJECTED" || t.status === "CLOSED");

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">
        رسايل الطلاب 💬
        {pending.length > 0 && (
          <span className="mr-3 rounded-full bg-amber-500/10 px-3 py-1 align-middle text-sm font-bold text-amber-500">
            {pending.length.toLocaleString("ar-EG")} مستنية موافقتك
          </span>
        )}
      </h1>
      <p className="mt-2 text-sm text-muted">
        الطالب بيبعت رسالة، والمحادثة مش بتتفتح غير لما توافق انت — كده القنوات
        بتفتح بس لما تقرر.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        {/* pending approvals first */}
        {[...pending, ...open].map((thread) => {
          const isPending = thread.status === "PENDING";
          return (
            <div
              key={thread.id}
              className={`rounded-2xl border bg-card p-5 ${isPending ? "border-amber-500/40" : "border-green-500/40"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Avatar
                    studentId={thread.student.id}
                    avatarPath={thread.student.avatarPath}
                    name={thread.student.name}
                    size={32}
                  />
                  <div>
                    <p className="font-black">{thread.student.name}</p>
                    <p dir="ltr" className="text-xs text-muted">{thread.student.phone}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isPending ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-600 dark:text-green-400"
                }`}>
                  {isPending ? "⏳ مستنية موافقة" : "🟢 مفتوحة"}
                </span>
              </div>

              <p className="mt-3 font-bold">📌 {thread.subject}</p>

              <div className="mt-3 flex flex-col gap-3">
                {thread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.sender === "student"
                        ? "self-start rounded-bl-sm bg-border"
                        : "self-end rounded-br-sm bg-primary text-primary-foreground"
                    }`}
                  >
                    {m.body}
                    <span className={`mt-1 block text-[10px] ${m.sender === "student" ? "text-muted" : "text-primary-foreground/70"}`}>
                      {m.sender === "student" ? thread.student.name : "المستر"} · {formatTime(m.createdAt)}
                    </span>
                  </div>
                ))}
              </div>

              {isPending ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <form action={acceptThreadAction}>
                    <input type="hidden" name="threadId" value={thread.id} />
                    <SubmitButton>✅ أوافق وافتحني المحادثة</SubmitButton>
                  </form>
                  <form action={rejectThreadAction}>
                    <input type="hidden" name="threadId" value={thread.id} />
                    <button className="rounded-xl border border-border px-4 py-2 text-sm font-bold text-muted hover:bg-border">
                      شفتها — مش هفتح محادثة
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  <form action={staffReplyAction} className="mt-4 flex gap-2">
                    <input type="hidden" name="threadId" value={thread.id} />
                    <input
                      name="body"
                      required
                      maxLength={1000}
                      placeholder="ردك للطالب…"
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
                    />
                    <SubmitButton>إرسال</SubmitButton>
                  </form>
                  <form action={staffCloseThreadAction} className="mt-3">
                    <input type="hidden" name="threadId" value={thread.id} />
                    <button className="text-xs text-muted underline hover:text-foreground">
                      اتقفلت — اقفل المحادثة
                    </button>
                  </form>
                </>
              )}
            </div>
          );
        })}

        {pending.length === 0 && open.length === 0 && (
          <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
            مفيش رسايل مستنية — كل حاجة تمام 👌
          </p>
        )}

        {/* history */}
        {done.length > 0 && (
          <div className="mt-4">
            <h2 className="text-sm font-black text-muted">منتهية ({done.length.toLocaleString("ar-EG")})</h2>
            <div className="mt-3 flex flex-col gap-2">
              {done.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <b className="truncate">{t.subject}</b>
                    <span className="shrink-0 text-xs text-muted">— {t.student.name}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-border px-2.5 py-0.5 text-xs font-bold text-muted">
                    {t.status === "REJECTED" ? "تم الاطلاع" : "منتهية ✅"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
