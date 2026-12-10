import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SoundEffects } from "@/components/SoundEffects";
import { PWARegister } from "@/components/PWARegister";
import { AntiTamper } from "@/components/AntiTamper";
import { ScrollTop } from "@/components/ScrollTop";

// Session-aware app (login state, per-student data, live countdowns):
// render per request instead of static prerender.
export const dynamic = "force-dynamic";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "بَسْط | دروس الرياضيات",
  manifest: "/manifest.webmanifest",
  description:
    "منصة بَسْط لدروس الرياضيات من الصف الأول الابتدائي للصف الثالث الإعدادي — دروس مسجلة، مراجعات، واشتراكات شهورية.",
  openGraph: {
    title: "بَسْط | دروس الرياضيات",
    description: "دروس ومراجعات من الأول الابتدائي للثالث الإعدادي — الرياضيات بَسْط ناها لك",
    type: "website",
    locale: "ar_EG",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d9488",
};

// applies the saved dark-mode choice before first paint (no flash)
const themeScript = `
try {
  if (localStorage.theme === "dark" || (!localStorage.theme && matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${cairo.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppButton />
        <ScrollTop />
        <SoundEffects />
        <PWARegister />
        <AntiTamper />
      </body>
    </html>
  );
}
