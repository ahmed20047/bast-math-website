import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const GRADES = [
  { slug: "grade-1-primary", name: "الصف الأول الابتدائي", order: 1 },
  { slug: "grade-2-primary", name: "الصف الثاني الابتدائي", order: 2 },
  { slug: "grade-3-primary", name: "الصف الثالث الابتدائي", order: 3 },
  { slug: "grade-4-primary", name: "الصف الرابع الابتدائي", order: 4 },
  { slug: "grade-5-primary", name: "الصف الخامس الابتدائي", order: 5 },
  { slug: "grade-6-primary", name: "الصف السادس الابتدائي", order: 6 },
  { slug: "grade-1-prep", name: "الصف الأول الإعدادي", order: 7 },
  { slug: "grade-2-prep", name: "الصف الثاني الإعدادي", order: 8 },
  { slug: "grade-3-prep", name: "الصف الثالث الإعدادي", order: 9 },
];

// placeholder prices — Ahmed edits them from the admin panel later
const PACKAGES = [
  { type: "MONTHLY", durationDays: 30, pricePiastres: 15000 },
  { type: "THREE_MONTHS", durationDays: 90, pricePiastres: 40000 },
  { type: "REVIEWS_ONLY", durationDays: 180, pricePiastres: 20000 },
];

// any public math video works as a placeholder until real lessons are added
const PLACEHOLDER_VIDEO = "WUvTyaaNkzM";

const SAMPLE_LESSONS = [
  { title: "مقدمة الدورة: إزاي تذاكر الرياضيات صح", isReview: false, isPreview: true },
  { title: "الدرس الأول: الأعداد والعمليات", isReview: false, isPreview: false },
  { title: "الدرس الثاني: الكسور العادية", isReview: false, isPreview: false },
  { title: "مراجعة الوحدة الأولى", isReview: true, isPreview: false },
  { title: "امتحان تجريبي بحل نموذجي", isReview: true, isPreview: false },
];

async function main() {
  // grades
  for (const g of GRADES) {
    const grade = await prisma.grade.upsert({
      where: { slug: g.slug },
      update: { name: g.name, order: g.order },
      create: g,
    });

    // 3 packages per grade
    for (const p of PACKAGES) {
      await prisma.package.upsert({
        where: { gradeId_type: { gradeId: grade.id, type: p.type } },
        update: { durationDays: p.durationDays, pricePiastres: p.pricePiastres },
        create: { ...p, gradeId: grade.id },
      });
    }
  }

  // sample lessons for both ends of the catalog
  for (const slug of ["grade-1-primary", "grade-1-prep"]) {
    const grade = await prisma.grade.findUnique({ where: { slug } });
    if (!grade) continue;
    for (let i = 0; i < SAMPLE_LESSONS.length; i++) {
      const l = SAMPLE_LESSONS[i];
      await prisma.lesson.upsert({
        where: { id: `${slug}-lesson-${i + 1}` },
        update: {},
        create: {
          id: `${slug}-lesson-${i + 1}`,
          gradeId: grade.id,
          title: l.title,
          youtubeId: l.isPreview ? PLACEHOLDER_VIDEO : null,
          isReview: l.isReview,
          isPreview: l.isPreview,
          order: i + 1,
        },
      });
    }
  }

  // test student
  await prisma.student.upsert({
    where: { phone: "01000000000" },
    update: {},
    create: {
      name: "طالب تجريبي",
      phone: "01000000000",
      passwordHash: await bcrypt.hash("123456", 10),
      referralCode: "BTEST0001",
    },
  });

  const counts = {
    grades: await prisma.grade.count(),
    packages: await prisma.package.count(),
    lessons: await prisma.lesson.count(),
    students: await prisma.student.count(),
  };
  console.log("Seed done:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
