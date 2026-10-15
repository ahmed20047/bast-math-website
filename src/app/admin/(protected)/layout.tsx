import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminLogoutAction } from "../login/actions";

// private admin area — always renders at request time
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  const links = [
    { href: "/admin", label: "الرئيسية" },
    { href: "/admin/receipts", label: "طلبات الدفع" },
    { href: "/admin/grades", label: "الصفوف والدروس" },
    { href: "/admin/coupons", label: "الكوبونات" },
    { href: "/admin/questions", label: "أسئلة الطلاب" },
    { href: "/admin/reports", label: "تقارير الأهالي" },
    { href: "/admin/leaderboard", label: "المتصدّرين" },
    { href: "/admin/payments", label: "وسائل الدفع" },
    { href: "/admin/students", label: "الطلاب" },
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
        <form action={adminLogoutAction}>
          <button className="text-sm text-muted hover:text-red-500">خروج</button>
        </form>
      </div>
      {children}
    </div>
  );
}
