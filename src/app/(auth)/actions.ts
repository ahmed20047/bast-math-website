"use server";

import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getStudentSession } from "@/lib/session";
import { validatePassword, validatePhone } from "@/lib/validation";
import { rateLimit, rateLimitMessage } from "@/lib/rate-limit";

async function generateReferralCode() {
  for (;;) {
    const code = "B" + randomBytes(4).toString("hex").toUpperCase(); // e.g. B3F9A1C2
    if (!(await db.student.findUnique({ where: { referralCode: code } }))) return code;
  }
}

export async function signupAction(_prev: string | null, formData: FormData) {
  if (!(await rateLimit("signup", 5, 30 * 60 * 1000))) {
    return rateLimitMessage(30);
  }
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const refCode = String(formData.get("ref") ?? "").trim();

  if (name.length < 2) return "اكتب اسمك بالكامل";
  if (!validatePhone(phone)) return "رقم الهاتف لازم يبدأ بـ 010 أو 011 أو 012 أو 015 ويكون 11 رقم";
  if (!validatePassword(password)) return "كلمة السر لازم تكون 6 حروف على الأقل";

  const existing = await db.student.findUnique({ where: { phone } });
  if (existing) return "رقم الهاتف ده مسجل قبل كده — سجّل دخول";

  // ignore self-referrals and unknown codes
  const referrer = refCode
    ? await db.student.findUnique({ where: { referralCode: refCode } })
    : null;

  const student = await db.student.create({
    data: {
      name,
      phone,
      passwordHash: await bcrypt.hash(password, 10),
      referralCode: await generateReferralCode(),
      referredById: referrer && referrer.phone !== phone ? referrer.id : null,
    },
  });

  const session = await getStudentSession();
  session.studentId = student.id;
  session.name = student.name;
  session.phone = student.phone;
  await session.save();

  redirect("/dashboard");
}

export async function loginAction(_prev: string | null, formData: FormData) {
  if (!(await rateLimit("login", 5, 10 * 60 * 1000))) {
    return rateLimitMessage(10);
  }
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "") || "/dashboard";

  const student = await db.student.findUnique({ where: { phone } });
  const ok = student && (await bcrypt.compare(password, student.passwordHash));

  // brute-force lock: 3 wrong passwords = locked for 30 minutes
  if (student?.lockedUntil && student.lockedUntil > new Date()) {
    const minutes = Math.ceil((student.lockedUntil.getTime() - Date.now()) / 60000);
    return `🔒 الحساب مقفول مؤقتاً بسبب محاولات دخول خاطئة — جرب بعد ${minutes} دقيقة`;
  }

  if (!ok) {
    if (student) {
      const failed = student.failedLogins + 1;
      if (failed >= 3) {
        await db.student.update({
          where: { id: student.id },
          data: {
            failedLogins: 0,
            lockedUntil: new Date(Date.now() + 30 * 60 * 1000),
          },
        });
        return "🔒 غلطت ٣ مرات — الحساب اتقفل ٣٠ دقيقة للأمان. نسيت كلمة السر؟ كلم الدعم";
      }
      await db.student.update({
        where: { id: student.id },
        data: { failedLogins: failed },
      });
      return `رقم الهاتف أو كلمة السر غير صحيحة — فاضل ${3 - failed} محاولات قبل القفل`;
    }
    return "رقم الهاتف أو كلمة السر غير صحيحة";
  }

  // correct password → clear any failed attempts
  if (student.failedLogins > 0 || student.lockedUntil) {
    await db.student.update({
      where: { id: student.id },
      data: { failedLogins: 0, lockedUntil: null },
    });
  }

  const session = await getStudentSession();
  session.studentId = student.id;
  session.name = student.name;
  session.phone = student.phone;
  await session.save();

  redirect(next);
}

export async function logoutAction() {
  const session = await getStudentSession();
  session.destroy();
  redirect("/");
}
