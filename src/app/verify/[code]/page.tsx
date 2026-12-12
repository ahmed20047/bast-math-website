import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PrintButton } from "@/components/PrintButton";

// public certificate page — shareable by code (no login) so students can
// send it to grandparents on WhatsApp; /verify/<code> proves it's real.
const TYPE_LABEL: Record<string, string> = {
  COMPLETION: "شهادة إتمام",
  EXAM: "شهادة تفوق",
  APPRECIATION: "شهادة تقدير",
};

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const cert = await db.certificate.findUnique({
    where: { verifyCode: code },
    include: { student: true },
  });
  if (!cert) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-4 flex justify-center print:hidden">
        <PrintButton />
      </div>

      {/* the certificate — branded, frame, print-ready */}
      <div className="animate-fade-up relative overflow-hidden rounded-3xl border-8 border-double border-primary bg-card p-10 text-center shadow-2xl print:border-4 print:shadow-none">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden />

        <p className="text-4xl font-black text-primary">بَسْط</p>
        <p className="mt-1 text-sm text-muted">منصة دروس الرياضيات · bast.com</p>

        <p className="mt-8 text-lg font-bold">{TYPE_LABEL[cert.type] ?? cert.type}</p>
        <div className="mx-auto mt-6 h-px w-40 bg-border" />

        <p className="mt-6 text-muted">تشهد المنصة بأن الطالب/الطالبة</p>
        <p className="mt-2 text-4xl font-black">{cert.student.name}</p>

        <p className="mt-6 text-muted">{cert.body}</p>

        <div className="mt-10 flex items-end justify-between text-sm">
          <div className="text-start">
            <p className="text-muted">تاريخ الإصدار</p>
            <p className="font-bold">{formatDate(cert.createdAt)}</p>
          </div>
          <span className="animate-float text-5xl">
            {cert.type === "EXAM" ? "🏆" : cert.type === "APPRECIATION" ? "🎖️" : "🎓"}
          </span>
          <div className="text-end">
            <p className="text-muted">إدارة المنصة</p>
            <p className="font-bold text-primary">بَسْط ✒️</p>
          </div>
        </div>

        <p dir="ltr" className="mt-6 rounded-full bg-border px-4 py-1.5 text-xs text-muted">
          Verify: {cert.verifyCode}
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-muted print:hidden">
        الرابط ده يقدر أي حد يفتحه ويتأكد إن الشهادة أصلية ✅
      </p>
    </div>
  );
}
