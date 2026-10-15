import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const grades = await db.grade.findMany({ select: { slug: true } });

  const staticPages = ["", "/terms", "/privacy", "/refund", "/contact", "/login", "/signup", "/leaderboard"].map(
    (path) => ({ url: `${base}${path}`, lastModified: new Date() })
  );
  const gradePages = grades.map((g) => ({
    url: `${base}/grades/${g.slug}`,
    lastModified: new Date(),
  }));

  return [...staticPages, ...gradePages];
}
