import { timingSafeEqual } from "crypto";
import { redirect } from "next/navigation";
import { db } from "./db";
import { getAdminSession, getStudentSession } from "./session";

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

export async function requireAdmin() {
  const session = await getAdminSession();
  if (session.role !== "admin") redirect("/admin/login");
}

export async function isAdmin() {
  const session = await getAdminSession();
  return session.role === "admin";
}

/** timing-safe comparison of the admin password against the env value */
export function checkAdminPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
