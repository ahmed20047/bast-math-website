const egp = new Intl.NumberFormat("ar-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

const dateFmt = new Intl.DateTimeFormat("ar-EG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

/** 15000 → "١٥٠ ج.م." (prices stored as integer piastres) */
export function formatPrice(piastres: number) {
  return egp.format(piastres / 100);
}

export function formatDate(date: Date | string) {
  return dateFmt.format(new Date(date));
}

const timeFmt = new Intl.DateTimeFormat("ar-EG", {
  hour: "numeric",
  minute: "2-digit",
});

/** "٣:٣٠ م" — for last-seen stamps */
export function formatTime(date: Date | string) {
  return timeFmt.format(new Date(date));
}

/** relative last-seen in Arabic: "دلوقتي", "قبل ٥ دقايق", "أمس ٩:١٥ م", … */
export function lastSeenLabel(date: Date | string | null) {
  if (!date) return "شافها قبل كده؟ لسه";
  const d = new Date(date);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "دلوقتي";
  if (diffMin < 60) return `قبل ${diffMin.toLocaleString("ar-EG")} دقيقة`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 6) return `قبل ${diffH.toLocaleString("ar-EG")} ساعة`;
  const sameDay = new Date().toDateString() === d.toDateString();
  if (sameDay) return `النهارده ${formatTime(d)}`;
  const yesterday = new Date(Date.now() - 86400000).toDateString() === d.toDateString();
  if (yesterday) return `أمس ${formatTime(d)}`;
  return `${formatDate(d)}`;
}

export const PACKAGE_LABELS: Record<string, string> = {
  MONTHLY: "شهر واحد",
  THREE_MONTHS: "٣ شهور",
  REVIEWS_ONLY: "مراجعات فقط",
};
