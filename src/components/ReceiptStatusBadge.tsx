const BADGES = {
  PENDING: { text: "قيد المراجعة", cls: "bg-amber-500/10 text-amber-500" },
  APPROVED: { text: "تم القبول ✓", cls: "bg-green-500/10 text-green-500" },
  REJECTED: { text: "مرفوض", cls: "bg-red-500/10 text-red-500" },
};

export function ReceiptStatusBadge({ status }: { status: string }) {
  const badge = BADGES[status as keyof typeof BADGES] ?? BADGES.PENDING;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>
      {badge.text}
    </span>
  );
}
