"use server";

import { randomUUID } from "crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { validateImage, isRealImage, validatePassword } from "@/lib/validation";

async function saveAvatar(studentId: string, currentPath: string | null, image: File) {
  const imageError = validateImage(image);
  if (imageError) return imageError;
  if (!(await isRealImage(image))) return "الملف ده مش صورة حقيقية";

  const ext = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
  const fileName = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "uploads", "avatars");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), Buffer.from(await image.arrayBuffer()));

  await db.student.update({ where: { id: studentId }, data: { avatarPath: fileName } });

  // remove the old file so uploads/ doesn't grow forever
  if (currentPath) {
    await unlink(path.join(dir, currentPath)).catch(() => {});
  }
  return null;
}

export async function updateAvatarAction(_prev: string | null, formData: FormData) {
  const student = await requireStudent();
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) return "اختار صورة الأول";
  const error = await saveAvatar(student.id, student.avatarPath, image);
  if (error) return error;
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return null;
}

export async function removeAvatarAction() {
  const student = await requireStudent();
  if (!student.avatarPath) return;
  await unlink(path.join(process.cwd(), "uploads", "avatars", student.avatarPath)).catch(() => {});
  await db.student.update({ where: { id: student.id }, data: { avatarPath: null } });
  revalidatePath("/dashboard/settings");
}

export async function updateProfileAction(_prev: string | null, formData: FormData) {
  const student = await requireStudent();
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return "الاسم قصير جداً";
  await db.student.update({ where: { id: student.id }, data: { name } });

  // keep the session cookie in sync so the header shows the new name
  const { getStudentSession } = await import("@/lib/session");
  const session = await getStudentSession();
  session.name = name;
  await session.save();

  revalidatePath("/", "layout");
  return null;
}

export async function changePasswordAction(_prev: string | null, formData: FormData) {
  const student = await requireStudent();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");

  if (!(await bcrypt.compare(current, student.passwordHash))) {
    return "كلمة السر الحالية غلط";
  }
  if (!validatePassword(next)) return "كلمة السر الجديدة لازم تكون 6 حروف على الأقل";

  await db.student.update({
    where: { id: student.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  return "success" as const;
}
