import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isAdmin } from "@/lib/auth";
import { canWatch } from "@/lib/access";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lesson = await db.lesson.findUnique({ where: { id } });
  if (!lesson?.pdfPath) return new NextResponse("Not found", { status: 404 });

  // admin always allowed; students need lesson access (subscriber/preview)
  if (!(await isAdmin())) {
    const student = await getStudent();
    const access = student ? await canWatch(student, lesson) : { canWatch: false };
    if (!access.canWatch) return new NextResponse("Unauthorized", { status: 404 });
  }

  try {
    const file = await readFile(path.join(process.cwd(), "uploads", "pdfs", lesson.pdfPath));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${encodeURIComponent(lesson.title)}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
