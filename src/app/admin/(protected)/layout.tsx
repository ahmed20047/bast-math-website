import Link from "next/link";
import { requireStaff } from "@/lib/auth";

// private admin area — always renders at request time. Access is role-based:
// the logged-in account needs MODERATOR or ADMIN (verified in lib/auth).

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireStaff();

  // moderators only see their daily work areas; admins see everything
  const links =
    staff.role === "ADMIN"
      ? [
          { href: "/admin", label: "الرئيسية" },
          { href: "/admin/receipts", label: "طلبات الدفع" },
          { href: "/admin/questions", label: "أسئلة الطلاب" },
          { href: "/admin/support", label: "رسايل الطلاب" },
          { href: "/admin/grades", label: "الصفوف والدروس" },
          { href: "/admin/coupons", label: "الكوبونات" },
          { href: "/admin/exams", label: "الامتحان الشامل" },
          { href: "/admin/certificates", label: "الشهادات 🎖️" },
          { href: "/admin/reports", label: "تقارير الأهالي" },
          { href: "/admin/leaderboard", label: "المتصدّرين" },
          { href: "/admin/payments", label: "الإعدادات" },
          { href: "/admin/students", label: "الطلاب" },
          { href: "/admin/staff", label: "المشرفين والأدمن" },
        ]
      : [
          { href: "/admin", label: "الرئيسية" },
          { href: "/admin/receipts", label: "طلبات الدفع" },
          { href: "/admin/questions", label: "أسئلة الطلاب" },
          { href: "/admin/support", label: "رسايل الطلاب" },
        ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <nav className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-4 py-2 text-sm font-bold hover:bg-primary/10 hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            {staff.role === "ADMIN" ? "أدمن" : "مشرف"} · {staff.name}
          </span>
          <Link href="/dashboard" className="text-sm text-muted hover:text-primary">
            حسابي ←
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
