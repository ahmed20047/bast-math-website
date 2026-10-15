"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approveReceiptAction, rejectReceiptAction } from "./actions";
import { formatDate, formatPrice, PACKAGE_LABELS } from "@/lib/format";
import { ReceiptStatusBadge } from "@/components/ReceiptStatusBadge";

export type ReceiptData = {
  id: string;
  status: string;
  studentNote: string | null;
  adminNote: string | null;
  createdAt: Date;
  studentName: string;
  studentPhone: string;
  gradeName: string;
  packageType: string;
  pricePiastres: number;
  couponCode: string | null;
  couponPercent: number;
  imagePath: string;
};

export function ReceiptCard({ receipt }: { receipt: ReceiptData }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function decide(fn: (id: string) => Promise<void>, needsConfirm = false) {
    if (needsConfirm && !confirm("تأكيد قبول الطلب وتفعيل الاشتراك؟")) return;
    setPending(true);
    await fn(receipt.id);
    router.refresh();
    setPending(false);
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-black">{receipt.studentName}</p>
          <p dir="ltr" className="text-sm text-muted">{receipt.studentPhone}</p>
        </div>
        <ReceiptStatusBadge status={receipt.status} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <div><p className="text-muted">الصف</p><p className="font-bold">{receipt.gradeName}</p></div>
        <div><p className="text-muted">الباقة</p><p className="font-bold">{PACKAGE_LABELS[receipt.packageType]}</p></div>
        <div><p className="text-muted">المبلغ</p>
          <p className="font-bold">
            {receipt.couponPercent > 0 ? (
              <>
                <span className="text-muted line-through">{formatPrice(receipt.pricePiastres)}</span>{" "}
                {formatPrice(Math.round(receipt.pricePiastres * (100 - receipt.couponPercent) / 100))}
              </>
            ) : formatPrice(receipt.pricePiastres)}
          </p>
        </div>
        <div><p className="text-muted">التاريخ</p><p className="font-bold">{formatDate(receipt.createdAt)}</p></div>
      </div>

      {receipt.couponCode && (
        <p className="mt-3 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          🎟️ كوبون {receipt.couponCode} (خصم {receipt.couponPercent}%)
        </p>
      )}
      {receipt.studentNote && (
        <p className="mt-3 rounded-xl bg-muted/10 px-4 py-2 text-sm">📝 {receipt.studentNote}</p>
      )}
      {receipt.status === "REJECTED" && receipt.adminNote && (
        <p className="mt-3 text-sm text-red-500">سبب الرفض: {receipt.adminNote}</p>
      )}

      {receipt.status === "PENDING" && (
        <>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            {receipt.imagePath === "free-coupon" ? (
              <p className="bg-primary/5 p-6 text-center text-sm font-bold text-primary">
                🎁 تفعيل فوري بكوبون مجاني — بدون إيصال
              </p>
            ) : (
              /* admin-only image route */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={`/api/receipts/${receipt.id}/image`}
                alt={`إيصال ${receipt.studentName}`}
                className="max-h-96 w-full object-contain bg-background"
              />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              disabled={pending}
              onClick={() => decide((id) => approveReceiptAction(id), true)}
              className="rounded-xl bg-green-600 px-5 py-2.5 font-bold text-white disabled:opacity-50"
            >
              ✓ قبول وتفعيل
            </button>
            <RejectButton
              disabled={pending}
              onReject={(note) => decide((id) => rejectReceiptAction(id, note))}
            />
          </div>
        </>
      )}
    </div>
  );
}

function RejectButton({
  disabled,
  onReject,
}: {
  disabled: boolean;
  onReject: (note: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  if (!open) {
    return (
      <button
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="rounded-xl bg-red-500/10 px-5 py-2.5 font-bold text-red-500 disabled:opacity-50"
      >
        ✗ رفض
      </button>
    );
  }

  return (
    <div className="flex flex-1 flex-wrap gap-2">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="سبب الرفض (هيشوفه الطالب)"
        className="min-w-48 flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
      />
      <button
        disabled={disabled}
        onClick={() => {
          setOpen(false);
          onReject(note.trim());
        }}
        className="rounded-xl bg-red-600 px-5 py-2.5 font-bold text-white disabled:opacity-50"
      >
        تأكيد الرفض
      </button>
    </div>
  );
}
