import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/** Distraction-free shell for sign-in, registration and onboarding. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-svh flex-col">
      {/* Soft backdrop so the card doesn't float on a flat page. */}
      <div
        aria-hidden
        className="-z-10 absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-muted),transparent_60%)]"
      />
      <header className="container mx-auto flex items-center justify-between px-6 py-6">
        <Link href="/" className="font-semibold tracking-tight">
          {SITE_NAME}
        </Link>
        <Link
          href="/"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to site
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        {children}
      </main>
    </div>
  );
}
