import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
      <div className="relative flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center">
            <Logo />
          </div>
          <div className="rounded-3xl border border-border/70 surface p-6 shadow-[0_0_60px_-30px_var(--brand)] sm:p-8">
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Your pass and account, protected by secure sign-in.
          </p>
        </div>
      </div>
    </div>
  );
}
