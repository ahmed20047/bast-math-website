import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { formatPrice, PACKAGE_LABELS } from "@/lib/format";
import { getPaymentSettings } from "@/lib/settings";
import { SubscribeForm } from "./SubscribeForm";

export default async function SubscribePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireStudent();
  const { slug } = await params;
  const grade = await db.grade.findUnique({
    where: { slug },
    include: { packages: { where: { isActive: true } } },
  });
  if (!grade) notFound();

  const payment = await getPaymentSettings();

  const packages = grade.packages
    .map((p) => ({
      id: p.id,
      label: PACKAGE_LABELS[p.type] ?? p.type,
      price: formatPrice(p.pricePiastres),
      pricePiastres: p.pricePiastres,
      durationDays: p.durationDays,
    }))
    .sort((a, b) => a.durationDays - b.durationDays);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href={`/grades/${grade.slug}`} className="text-sm text-muted hover:text-primary">
        → رجوع لـ {grade.name}
      </Link>
      <h1 className="mt-4 text-3xl font-black">اشترك في {grade.name}</h1>
      <p className="mt-2 text-muted">اختار الباقة اللي تناسبك</p>

      <div className="mt-8">
        <SubscribeForm
          packages={packages}
          gradeName={grade.name}
          payment={payment}
        />
      </div>
    </div>
  );
}
