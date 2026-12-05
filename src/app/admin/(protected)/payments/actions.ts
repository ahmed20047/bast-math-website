"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  getLandingMode,
  saveLandingMode,
  savePaymentSettings,
  saveReferralDays,
} from "@/lib/settings";

export async function savePaymentSettingsAction(formData: FormData) {
  await requireAdmin();

  await savePaymentSettings({
    instapay: String(formData.get("instapay") ?? "").trim(),
    vodafoneCash: String(formData.get("vodafoneCash") ?? "").trim(),
    note: String(formData.get("note") ?? "").trim(),
    supportPhone: String(formData.get("supportPhone") ?? "").trim(),
  });

  // refresh every page that displays payment info
  revalidatePath("/", "layout");
}

export async function saveReferralDaysAction(formData: FormData) {
  await requireAdmin();

  const days = parseInt(String(formData.get("days") ?? "0"), 10);
  if (!Number.isFinite(days) || days < 1 || days > 365) return;

  await saveReferralDays(days);
  revalidatePath("/", "layout");
}

export async function saveLandingModeAction() {
  await requireAdmin();

  // single button flips the current state — the form shows what it does
  await saveLandingMode(!(await getLandingMode()));
  revalidatePath("/admin/payments");
}
