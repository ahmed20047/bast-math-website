import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isAdmin } from "@/lib/auth";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await params;

  // only the owner or the admin may load an avatar
  const student = await getStudent();
  if (student?.id !== studentId && !(await isAdmin())) {
    return new NextResponse("Unauthorized", { status: 404 });
  }

  const target = await db.student.findUnique({ where: { id: studentId } });
  if (!target?.avatarPath) return new NextResponse("Not found", { status: 404 });

  try {
    const file = await readFile(
      path.join(process.cwd(), "uploads", "avatars", target.avatarPath)
    );
    const ext = target.avatarPath.split(".").pop() ?? "jpg";
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": MIME[ext] ?? "image/jpeg",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
