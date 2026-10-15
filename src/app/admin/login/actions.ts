"use server";

import { redirect } from "next/navigation";
import { checkAdminPassword } from "@/lib/auth";
import { getAdminSession } from "@/lib/session";
import { rateLimit, rateLimitMessage } from "@/lib/rate-limit";

export async function adminLoginAction(_prev: string | null, formData: FormData) {
  if (!(await rateLimit("admin-login", 3, 15 * 60 * 1000))) {
    return rateLimitMessage(15);
  }
  const password = String(formData.get("password") ?? "");

  if (!checkAdminPassword(password)) return "كلمة السر غلط";

  const session = await getAdminSession();
  session.role = "admin";
  await session.save();

  redirect("/admin");
}

export async function adminLogoutAction() {
  const session = await getAdminSession();
  session.destroy();
  redirect("/admin/login");
}
