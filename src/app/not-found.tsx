import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
      <div className="relative">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mt-10 text-7xl font-black neon-text">404</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">This page went offline</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          The link you followed does not exist. Head back to the downloader to analyze a video link.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
