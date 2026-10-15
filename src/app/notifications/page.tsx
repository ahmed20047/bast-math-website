import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import {
  openNotificationAction,
  markNotificationReadAction,
  deleteNotificationAction,
  markAllReadAction,
  clearAllNotificationsAction,
} from "./actions";

// personal notifications — always render at request time
export const instant = false;

export const metadata = { title: "الإشعارات 🔔 | بَسْط" };

export default async function NotificationsPage() {
  const student = await requireStudent();

  const notifications = await db.notification.findMany({
    where: { studentId: student.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="animate-fade-up text-3xl font-black">
          الإشعارات 🔔
          {unreadCount > 0 && (
            <span className="mr-2 rounded-full bg-red-500 px-2.5 py-0.5 align-middle text-xs font-black text-white">
              {unreadCount.toLocaleString("ar-EG")} جديد
            </span>
          )}
        </h1>

        {notifications.length > 0 && (
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <form action={markAllReadAction}>
                <button className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-bold text-primary transition-transform hover:scale-105 active:scale-95">
                  ✓ حدّد الكل مقروء
                </button>
              </form>
            )}
            <form action={clearAllNotificationsAction}>
              <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-bold text-red-500 transition-transform hover:scale-105 active:scale-95">
                🗑 مسح الكل
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        {notifications.map((notification) => {
          const isNew = !notification.readAt;
          return (
            <div
              key={notification.id}
              className={`animate-fade-up rounded-2xl border p-5 transition-all ${
                isNew ? "border-primary/40 bg-primary/5" : "border-border bg-card opacity-75"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-black">
                    {isNew && (
                      <span className="ml-2 inline-block rounded-full bg-red-500 px-2 py-0.5 align-middle text-[10px] font-black text-white">
                        جديد
                      </span>
                    )}
                    {notification.title}
                  </p>
                  {notification.body && (
                    <p className="mt-1 text-sm text-muted">{notification.body}</p>
                  )}
                  <p className="mt-1 text-xs text-muted">{formatDate(notification.createdAt)}</p>
                </div>

                {/* delete one */}
                <form
                  action={async () => {
                    "use server";
                    await deleteNotificationAction(notification.id);
                  }}
                >
                  <button
                    title="مسح الإشعار"
                    className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    🗑
                  </button>
                </form>
              </div>

              {/* actions: open (marks read) / mark read without opening */}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {notification.link && (
                  <form action={openNotificationAction}>
                    <input type="hidden" name="notificationId" value={notification.id} />
                    <input type="hidden" name="link" value={notification.link} />
                    <button
                      className={`rounded-xl px-4 py-2 text-sm font-bold transition-transform hover:scale-105 active:scale-95 ${
                        isNew ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {isNew ? "✓ افتح (يتقري)" : "افتح ←"}
                    </button>
                  </form>
                )}
                {isNew && (
                  <form
                    action={async () => {
                      "use server";
                      await markNotificationReadAction(notification.id);
                    }}
                  >
                    <button className="text-xs text-muted hover:text-primary hover:underline">
                      حدده مقروء من غير ما أفتح
                    </button>
                  </form>
                )}
              </div>
            </div>
          );
        })}

        {notifications.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="animate-float text-5xl">📭</p>
            <p className="mt-4 font-bold">مفيش إشعارات خالص</p>
            <p className="mt-1 text-sm text-muted">
              أول ما يضاف درس جديد في صفك أو يتفعل اشتراكك هتلاقيه هنا
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
