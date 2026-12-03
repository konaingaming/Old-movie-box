import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const px = size === "512" ? 512 : 192;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #040704 0%, #0b1a0b 100%)",
          color: "#39ff14",
          fontSize: px * 0.3,
          fontWeight: 800,
          letterSpacing: -px * 0.01,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: px * 0.78,
            height: px * 0.78,
            border: `${Math.round(px * 0.035)}px solid #39ff14`,
            borderRadius: px * 0.24,
            boxShadow: `0 0 ${px * 0.1}px rgba(57, 255, 20, 0.45)`,
          }}
        >
          UDP
        </div>
      </div>
    ),
    { width: px, height: px },
  );
}
