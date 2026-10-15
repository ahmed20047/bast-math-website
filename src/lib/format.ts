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

export const PACKAGE_LABELS: Record<string, string> = {
  MONTHLY: "شهر واحد",
  THREE_MONTHS: "٣ شهور",
  REVIEWS_ONLY: "مراجعات فقط",
};
