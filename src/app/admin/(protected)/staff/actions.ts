"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const ROLES = [Role.STUDENT, Role.MODERATOR, Role.ADMIN] as const;

export async function setStudentRoleAction(formData: FormData) {
  const me = await requireAdmin();

  const studentId = String(formData.get("studentId") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!studentId || !ROLES.includes(role)) return;

  const target = await db.student.findUnique({ where: { id: studentId } });
  if (!target) return;

  // can't change your own role — you'd risk locking yourself out mid-click
  if (target.id === me.id) return;

  // can't demote the last admin — the platform would have no one to manage it
  if (target.role === Role.ADMIN && role !== Role.ADMIN) {
    const adminCount = await db.student.count({ where: { role: Role.ADMIN } });
    if (adminCount <= 1) return;
  }

  await db.student.update({ where: { id: studentId }, data: { role } });
  revalidatePath("/admin/staff");
}
