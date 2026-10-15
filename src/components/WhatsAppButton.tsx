import { Suspense } from "react";
import { connection } from "next/server";
import { getPaymentSettings } from "@/lib/settings";

async function WhatsAppButtonInner() {
  // reads the admin-controlled number — can't be prerendered
  await connection();
  const support = (await getPaymentSettings()).supportPhone;
  if (!support) return null;
  const waLink = `https://wa.me/${support.replace(/\D/g, "")}`;

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل واتساب"
      className="animate-float fixed bottom-5 left-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-green-500 text-white shadow-xl transition-transform hover:scale-110 active:scale-95"
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8 fill-current">
        <path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.9 5 2.3 7L4 29l7.3-2.3c1.9 1 4 1.6 6.2 1.6h.5c6.6 0 12-5.3 12-11.9S22.6 3 16 3zm5.9 16.2c-.3.8-1.7 1.6-2.3 1.6-.6.1-1.4.1-2.2-.1-.5-.2-1.2-.4-2-.8-3.5-1.5-5.8-5-6-5.3-.2-.2-1.4-1.9-1.4-3.6 0-1.7.9-2.6 1.2-2.9.3-.3.7-.4 1-.4h.7c.2 0 .5-.1.8.6.3.8 1 2.6 1.1 2.8.1.2.2.4 0 .7-.1.3-.2.4-.4.7l-.6.7c-.2.2-.4.4-.2.8.2.4 1 1.6 2.2 2.6 1.5 1.4 2.8 1.8 3.2 2 .4.2.6.2.9-.1.2-.3 1-1.2 1.3-1.6.3-.4.5-.3.9-.2.4.1 2.3 1.1 2.7 1.3.4.2.7.3.8.5.1.2.1 1-.2 1.9z" />
      </svg>
    </a>
  );
}

export function WhatsAppButton() {
  return (
    <Suspense fallback={null}>
      <WhatsAppButtonInner />
    </Suspense>
  );
}
