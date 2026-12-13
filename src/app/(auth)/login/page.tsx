import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginPanel } from "@/features/sign-in";
import { getCurrentUser } from "@/lib/current-user";
import { safeRedirectPath, withNext } from "@/lib/safe-redirect";
import { SITE_NAME } from "@/lib/site";
import { AuthCard } from "../_components/auth-card";

export const metadata: Metadata = {
  title: "Log in",
  description: `Log in to ${SITE_NAME} to keep your reading list and favourite authors and influencers.`,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    /** Set by Google sign-in when it fails. */
    error?: string;
  }>;
}) {
  const { next, error } = await searchParams;
  const callbackURL = safeRedirectPath(next);
  if (await getCurrentUser()) redirect(callbackURL);

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to your account"
      footer={
        <>
          Don't have an account?{" "}
          <Link
            href={withNext("/register", next ? callbackURL : null)}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Register
          </Link>
        </>
      }
    >
      {error && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Signing in with Google didn't work. Please try again.
        </p>
      )}
      <LoginPanel callbackURL={callbackURL} />
    </AuthCard>
  );
}
