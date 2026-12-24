import { ImageResponse } from "next/og";

export const alt = "WebSpark360 — Web Development & IT Services";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 85% 20%, rgba(27,103,178,0.45), transparent 55%), linear-gradient(135deg, #071122 0%, #0B1220 60%, #102447 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="74" height="46" viewBox="0 0 120 72" fill="none">
            <path
              d="M14 22L32 58L47 28"
              stroke="#38BDF8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M47 28L66 58L91 18"
              stroke="#38BDF8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M78 14L104 6L99 31L78 14Z" fill="#38BDF8" />
          </svg>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em" }}>
            <span style={{ color: "#FFFFFF" }}>WebSpark</span>
            <span style={{ color: "#38BDF8" }}>360</span>
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 920 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            Web Development &amp; IT Services for Growing Businesses
          </div>
          <div style={{ fontSize: 28, color: "rgba(255,255,255,0.78)", lineHeight: 1.35 }}>
            Websites · Mobile Apps · Custom Software · AI Automation · Cloud
          </div>
        </div>

        {/* Footer row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 28,
            fontSize: 22,
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <span>webspark360.com</span>
          <span style={{ color: "#7DD3FC" }}>Noida, India</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
