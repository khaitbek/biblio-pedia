import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInWithGoogle } from "@/features/sign-in-with-google";
import { getCurrentUser } from "@/lib/current-user";
import { safeRedirectPath, withNext } from "@/lib/safe-redirect";
import { SITE_NAME } from "@/lib/site";
import { AuthCard } from "../_components/auth-card";

export const metadata: Metadata = {
  title: "Register",
  description: `Create a ${SITE_NAME} account to collect books and follow your favourite authors and influencers.`,
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const callbackURL = safeRedirectPath(next);
  if (await getCurrentUser()) redirect(callbackURL);

  return (
    <AuthCard
      title="Create your account"
      description="Build a reading list and keep track of the authors and influencers you love."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={withNext("/login", next ? callbackURL : null)}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <SignInWithGoogle callbackURL={callbackURL} label="Sign up with Google" />
    </AuthCard>
  );
}
