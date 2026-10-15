import { db } from "@/lib/db";
import { ReceiptCard, type ReceiptData } from "./ReceiptCard";

export default async function AdminReceiptsPage() {
  const [receipts, coupons] = await Promise.all([
    db.receipt.findMany({
      include: { student: true, package: { include: { grade: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.coupon.findMany(),
  ]);

  const pending = receipts.filter((r) => r.status === "PENDING");
  const decided = receipts.filter((r) => r.status !== "PENDING");

  const toData = (r: (typeof receipts)[number]): ReceiptData => ({
    id: r.id,
    status: r.status,
    studentNote: r.studentNote,
    adminNote: r.adminNote,
    createdAt: r.createdAt,
    studentName: r.student.name,
    studentPhone: r.student.phone,
    gradeName: r.package.grade.name,
    packageType: r.package.type,
    pricePiastres: r.package.pricePiastres,
    couponCode: r.couponCode,
    imagePath: r.imagePath,
    couponPercent: r.couponCode
      ? coupons.find((c) => c.code === r.couponCode)?.discountPercent ?? 0
      : 0,
  });

  return (
    <div>
      <h1 className="text-2xl font-black">طلبات الدفع</h1>

      <h2 className="mt-6 text-lg font-black text-amber-500">
        مستنية ({pending.length})
      </h2>
      <div className="mt-3 flex flex-col gap-4">
        {pending.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش طلبات مستنية — تمام ✅
          </p>
        )}
        {pending.map((r) => (
          <ReceiptCard key={r.id} receipt={toData(r)} />
        ))}
      </div>

      {decided.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-black text-muted">محسومين ({decided.length})</h2>
          <div className="mt-3 flex flex-col gap-4 opacity-75">
            {decided.map((r) => (
              <ReceiptCard key={r.id} receipt={toData(r)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
