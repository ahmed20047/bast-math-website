# Bast — Math Lessons Platform 📐

A subscription-based platform for recorded math lessons, built for Egyptian students from Grade 1 Primary through Grade 3 Preparatory.

Students pick their grade, subscribe to one of three packages (monthly / 3 months / reviews-only), pay through InstaPay or Vodafone Cash, and watch watermarked video lessons. The admin panel handles everything else: lessons, quizzes, payments, students, coupons, and site settings.

**by Ahmed Osama Mohamed**

## Features

- **9 grades**, each with 3 subscription packages and adjustable pricing
- **Manual payments** — students upload a receipt screenshot, admin approves from the dashboard
- **Watermarked video player** — a moving name + phone overlay deters and traces leaking
- **MCQ quizzes** per lesson: 2 attempts (second one graded at half points), random question order, optional timer, answer key after the final attempt
- **Weekly & monthly competitions** with a live countdown — top 3 automatically receive personal discount coupons
- **Points & badges** for watching lessons and solving quizzes
- **Q&A** — students ask questions under a lesson, answered questions become public
- **In-app notifications** — new lessons, payment approvals/rejections, competition wins
- **Per-lesson PDF handouts** (subscriber-only downloads)
- **Referral system** — invite a friend, get reward days when they subscribe
- **Completion certificates** after finishing every lesson in a grade
- **Parent weekly reports** — ready-to-send WhatsApp summaries per student
- **Admin panel** — receipts queue, grades/lessons CRUD, coupons (discount / free-access), ban system, subscription duration control, password resets, payment settings, student export to Excel
- **Security** — per-account brute-force lockout, per-IP rate limiting, magic-byte upload validation, security headers, timing-safe admin auth

## Stack

- Next.js (App Router, TypeScript) + Tailwind CSS
- Prisma + SQLite (swap the provider to Postgres when scaling)
- iron-session for auth (students + admin), bcryptjs for passwords
- Server Actions for all mutations

## Run it

```bash
npm install
cp .env.example .env    # fill SESSION_SECRET + ADMIN_PASSWORD + payment info
npx prisma db push
npm run seed
npm run dev             # http://localhost:3000
```

Admin panel lives at `/admin` (password from `.env`). A test student account comes with the seed: `01000000000` / `123456`.

## Notes

- SQLite needs a persistent disk in production — a small VPS or Railway/Render with a volume works, or switch Prisma to Postgres
- Uploads (receipts, avatars, PDFs) live in `uploads/` and are served only through guarded routes
- Deployment checklist: generate a fresh `SESSION_SECRET`, set a strong `ADMIN_PASSWORD`, run behind HTTPS
