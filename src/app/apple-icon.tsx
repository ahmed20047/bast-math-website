import { ImageResponse } from "next/og";

// iPhone/iPad home-screen icon (apple-touch-icon). No text — the glyph reads
// at 60px; letters blur. Rounded corners are added by iOS itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)",
          fontSize: 120,
          color: "#ffffff",
        }}
      >
        √
      </div>
    ),
    { ...size }
  );
}
