import { db } from "./db";

export type PaymentSettings = {
  instapay: string;
  vodafoneCash: string;
  note: string;
  supportPhone: string;
};

const KEYS = {
  instapay: "payment:instapay",
  vodafoneCash: "payment:vodafone",
  note: "payment:note",
  supportPhone: "platform:supportPhone",
} as const;

/** payment methods from the DB, falling back to .env defaults */
export async function getPaymentSettings(): Promise<PaymentSettings> {
  const rows = await db.setting.findMany({
    where: { key: { in: Object.values(KEYS) } },
  });
  const byKey = new Map(rows.map((r) => [r.key, r.value]));

  return {
    instapay: byKey.get(KEYS.instapay) ?? process.env.INSTAPAY_ADDRESS ?? "",
    vodafoneCash: byKey.get(KEYS.vodafoneCash) ?? process.env.VODAFONE_CASH_NUMBER ?? "",
    note: byKey.get(KEYS.note) ?? process.env.PAYMENT_NOTE ?? "",
    supportPhone: byKey.get(KEYS.supportPhone) ?? process.env.SUPPORT_PHONE ?? "",
  };
}

const REFERRAL_KEY = "referral:rewardDays";

/** referral reward days — admin-controlled, default 12 */
export async function getReferralDays(): Promise<number> {
  const row = await db.setting.findUnique({ where: { key: REFERRAL_KEY } });
  const value = parseInt(row?.value ?? process.env.REFERRAL_DAYS ?? "12", 10);
  return Number.isFinite(value) && value > 0 ? value : 12;
}

export async function saveReferralDays(days: number) {
  await db.setting.upsert({
    where: { key: REFERRAL_KEY },
    update: { value: String(days) },
    create: { key: REFERRAL_KEY, value: String(days) },
  });
}

export async function savePaymentSettings(settings: PaymentSettings) {
  const entries = [
    { key: KEYS.instapay, value: settings.instapay },
    { key: KEYS.vodafoneCash, value: settings.vodafoneCash },
    { key: KEYS.note, value: settings.note },
    { key: KEYS.supportPhone, value: settings.supportPhone },
  ];
  for (const entry of entries) {
    await db.setting.upsert({
      where: { key: entry.key },
      update: { value: entry.value },
      create: entry,
    });
  }
}

const LANDING_KEY = "platform:landingMode";

/** pre-launch landing page mode — off by default (fresh deploys show the platform) */
export async function getLandingMode(): Promise<boolean> {
  const row = await db.setting.findUnique({ where: { key: LANDING_KEY } });
  return row?.value === "on";
}

export async function setLandingMode(on: boolean) {
  await db.setting.upsert({
    where: { key: LANDING_KEY },
    update: { value: on ? "on" : "off" },
    create: { key: LANDING_KEY, value: on ? "on" : "off" },
  });
}
