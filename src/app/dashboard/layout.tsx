import { requireStudent } from "@/lib/auth";

// private page — always renders at request time, no prerendered shell
export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const student = await requireStudent();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black">أهلاً، {student.name} 👋</h1>
      {children}
    </div>
  );
}
