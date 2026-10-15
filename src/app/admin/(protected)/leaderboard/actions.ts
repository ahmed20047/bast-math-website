"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const KEYS = ["leaderboard:reward1", "leaderboard:reward2", "leaderboard:reward3"];

export async function saveRewardCodesAction(formData: FormData) {
  await requireAdmin();

  for (let i = 0; i < KEYS.length; i++) {
    const value = String(formData.get(`reward${i + 1}`) ?? "").trim().toUpperCase();
    await db.setting.upsert({
      where: { key: KEYS[i] },
      update: { value },
      create: { key: KEYS[i], value },
    });
  }

  revalidatePath("/admin/leaderboard");
  revalidatePath("/leaderboard");
}
