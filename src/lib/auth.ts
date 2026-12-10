import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { db } from "./db";
import { getStudentSession } from "./session";

export async function getStudent() {
  const session = await getStudentSession();
  if (!session.studentId) return null;
  const student = await db.student.findUnique({
    where: { id: session.studentId },
  });
  return student;
}

export async function requireStudent(next?: string) {
  const student = await getStudent();
  if (!student) {
    redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  }
  return student;
}

/**
 * Staff = MODERATOR or ADMIN. Moderators handle the daily queue work
 * (receipts + questions); admins additionally control settings, grades,
 * students, coupons, reports and staff management.
 */
export async function getStaff() {
  const student = await getStudent();
  if (!student) return null;
  return student.role === Role.MODERATOR || student.role === Role.ADMIN
    ? student
    : null;
}

/** staff-only area: must be logged in with MODERATOR or ADMIN role */
export async function requireStaff() {
  const student = await getStudent();
  if (!student) redirect("/login?next=%2Fadmin");
  if (student.role !== Role.MODERATOR && student.role !== Role.ADMIN) {
    redirect("/dashboard");
  }
  return student;
}

/** full-admin area: settings, students, grades, coupons, reports, staff */
export async function requireAdmin() {
  const student = await getStudent();
  if (!student) redirect("/login?next=%2Fadmin");
  if (student.role !== Role.ADMIN) redirect("/dashboard");
  return student;
}

export async function isStaff() {
  const student = await getStudent();
  return student?.role === Role.MODERATOR || student?.role === Role.ADMIN;
}

export async function isAdmin() {
  const student = await getStudent();
  return student?.role === Role.ADMIN;
}
