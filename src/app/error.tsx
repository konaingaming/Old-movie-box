"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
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
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
      <div className="relative max-w-md">
        <p className="text-6xl font-black neon-text">Oops</p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">
          Kuch ghalat ho gaya
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Page load nahi ho saka. Internet check karein aur dobara koshish karein.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            Dobara koshish karein
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-semibold"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
