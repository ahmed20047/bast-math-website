import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return new NextResponse("Unauthorized", { status: 404 });
  }

  const { id } = await params;
  const receipt = await db.receipt.findUnique({ where: { id } });
  if (!receipt) return new NextResponse("Not found", { status: 404 });

  try {
    const file = await readFile(
      path.join(process.cwd(), "uploads", "receipts", receipt.imagePath)
    );
    const ext = receipt.imagePath.split(".").pop() ?? "jpg";
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": MIME[ext] ?? "image/jpeg",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
