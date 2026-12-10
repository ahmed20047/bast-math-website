import { ImageResponse } from "next/og";

// Share card for WhatsApp/Facebook/Twitter link previews — a plain text share
// link looks unfinished; this puts the brand + promise in front of parents.

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "بَسْط — منصة دروس الرياضيات";

let arabicFont: ArrayBuffer | null | undefined;
async function loadArabicFont() {
  if (arabicFont !== undefined) return arabicFont;
  try {
    // woff (not woff2) — satori accepts woff/ttf/otf
    const res = await fetch(
      "https://cdn.jsdelivr.net/npm/@fontsource/cairo@5.0.14/files/cairo-arabic-700-normal.woff"
    );
    if (!res.ok) throw new Error(`font fetch ${res.status}`);
    arabicFont = await res.arrayBuffer();
  } catch {
    arabicFont = null; // offline fallback: latin-only layout below
  }
  return arabicFont;
}

export default async function OGImage() {
  const font = await loadArabicFont();
  const fonts = font ? [{ name: "cairo", data: new Uint8Array(font), weight: 700 as const }] : [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #042f2e 0%, #0f766e 55%, #14b8a6 100%)",
          position: "relative",
        }}
      >
        {/* soft math symbols watermark */}
        <div style={{ position: "absolute", top: 40, left: 60, fontSize: 90, color: "rgba(255,255,255,0.08)" }}>√</div>
        <div style={{ position: "absolute", bottom: 30, right: 60, fontSize: 110, color: "rgba(255,255,255,0.08)" }}>π</div>
        <div style={{ position: "absolute", top: 80, right: 140, fontSize: 70, color: "rgba(255,255,255,0.07)" }}>∑</div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 130,
            height: 130,
            borderRadius: 32,
            background: "rgba(255,255,255,0.15)",
            border: "3px solid rgba(255,255,255,0.35)",
            fontSize: 72,
            color: "#ffffff",
            marginBottom: 34,
          }}
        >
          √
        </div>

        {font ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              fontFamily: "cairo",
            }}
          >
            <div style={{ fontSize: 96, fontWeight: 700, color: "#ffffff" }}>
              بَسْط | دروس الرياضيات
            </div>
            <div style={{ fontSize: 44, color: "#99f6e4", marginTop: 22 }}>
              من الأول الابتدائي للثالث الإعدادي — بَسْط ناها ليك
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              fontFamily: "sans-serif",
            }}
          >
            <div style={{ fontSize: 110, fontWeight: 700, color: "#ffffff" }}>BAST</div>
            <div style={{ fontSize: 40, color: "#99f6e4", marginTop: 16 }}>
              Math lessons · Grades 1-9
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            marginTop: 40,
            padding: "14px 44px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.92)",
            fontSize: 34,
            fontWeight: 700,
            color: "#0f766e",
            fontFamily: font ? "cairo" : "sans-serif",
          }}
        >
          {font ? "🎬 دروس مسجلة · امتحانات · مسابقات" : "Recorded lessons · Quizzes · Contests"}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
