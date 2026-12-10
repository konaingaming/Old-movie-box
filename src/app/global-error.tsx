"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#05070a",
          color: "#e8fff2",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div>
          <p style={{ fontSize: 48, fontWeight: 900, color: "#2bff88", margin: 0 }}>Oops</p>
          <h1 style={{ fontSize: 22, margin: "12px 0 8px" }}>Kuch ghalat ho gaya</h1>
          <p style={{ fontSize: 14, color: "#9bb3a8", margin: 0 }}>
            App load nahi ho saki. Dobara koshish karein.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              padding: "12px 20px",
              borderRadius: 12,
              border: "none",
              background: "#2bff88",
              color: "#04140b",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Dobara koshish karein
          </button>
        </div>
      </body>
    </html>
  );
}
