import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) {
    return new NextResponse("Unauthorized", { status: 404 });
  }

  const students = await db.student.findMany({
    include: {
      subscriptions: { include: { grade: true } },
      _count: { select: { lessonViews: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const header = ["الاسم", "الهاتف", "تاريخ التسجيل", "الحالة", "الاشتراكات", "دروس شاهدها"];
  const rows = students.map((s) => {
    const banned =
      s.bannedUntil && s.bannedUntil > new Date()
        ? s.bannedUntil.getFullYear() > 9000
          ? "محظور مدى الحياة"
          : `محظور حتى ${s.bannedUntil.toISOString().slice(0, 10)}`
        : "نشط";
    const subs = s.subscriptions
      .map(
        (sub) =>
          `${sub.grade.name} (${sub.type === "FULL" ? "كامل" : "مراجعات"}) حتى ${sub.expiresAt.toISOString().slice(0, 10)}${sub.paused ? " موقوف" : ""}`
      )
      .join(" | ");
    return [
      csvCell(s.name),
      csvCell(s.phone),
      csvCell(s.createdAt.toISOString().slice(0, 10)),
      csvCell(banned),
      csvCell(subs),
      csvCell(String(s._count.lessonViews)),
    ].join(",");
  });

  // BOM so Excel opens Arabic correctly
  const csv = "﻿" + [header.map(csvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bast-students-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
