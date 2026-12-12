import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getStudent } from "@/lib/auth";
import { ThemeToggle } from "./ThemeToggle";
import { LogoutButton } from "./LogoutButton";
import { Avatar } from "./Avatar";
import { db } from "@/lib/db";

async function HeaderInner() {
  // session cookies can't exist at prerender time — always render live
  await connection();
  const student = await getStudent();

  let unreadNotifications = 0;
  if (student) {
    unreadNotifications = await db.notification.count({
      where: { studentId: student.id, readAt: null },
    });
  }

  return (
    <header className="sticky top-0 z-40 bg-card/85 backdrop-blur">
      {/* rainbow ribbon under the header */}
      <div className="header-rainbow absolute inset-x-0 bottom-0 h-[3px]" aria-hidden />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="group flex items-center gap-2 text-2xl font-black text-primary">
          <span className="logo-glow logo-spin grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground text-lg shadow-md">
            √
          </span>
          <span className="transition-transform duration-200 group-hover:scale-110">بَسْط</span>
        </Link>
        <nav className="flex items-center gap-3 sm:gap-5">
          <Link href="/" className="nav-link hidden text-sm font-bold sm:block transition-colors hover:text-primary">
            الصفوف
          </Link>
          {student && (
            <Link
              href="/notifications"
              title="الإشعارات"
              aria-label="الإشعارات"
              className="relative rounded-lg p-2 text-xl transition-transform hover:scale-110"
            >
              🔔
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-[10px] font-black text-white">
                  {unreadNotifications > 9 ? "٩+" : unreadNotifications.toLocaleString("ar-EG")}
                </span>
              )}
            </Link>
          )}
          {student && (
            <Link
              href="/support"
              title="كلم المستر"
              aria-label="كلم المستر"
              className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary transition-transform hover:scale-105"
            >
              💬 كلم المستر
            </Link>
          )}
          {student && student.role !== "STUDENT" && (
            <Link
              href="/admin"
              title="لوحة الإدارة"
              aria-label="لوحة الإدارة"
              className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary transition-transform hover:scale-105"
            >
              ⚙️ الإدارة
            </Link>
          )}
          <Link
            href="/leaderboard"
            title="المتصدّرين"
            aria-label="المتصدّرين"
            className="animate-wiggle rounded-lg p-2 text-xl transition-transform hover:scale-110"
          >
            🏆
          </Link>
          <ThemeToggle />
          {student ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95"
              >
                <Avatar
                  studentId={student.id}
                  avatarPath={student.avatarPath}
                  name={student.name}
                  size={32}
                />
                {student.name}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link text-sm font-bold transition-colors hover:text-primary">
                دخول
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95"
              >
                حساب جديد
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Header() {
  return (
    <Suspense
      fallback={<div className="h-16 border-b border-border bg-card/80" aria-hidden />}
    >
      <HeaderInner />
    </Suspense>
  );
}
