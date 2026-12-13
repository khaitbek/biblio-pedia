"use client";

import { SignInWithGoogle } from "@/features/sign-in-with-google";
import { SignInForm } from "./form";

/**
 * Everything needed to sign in: Google (which also signs new users up) and
 * email + password for staff accounts. Shared by /login and the sign-in modal.
 */
export function LoginPanel({
  callbackURL,
  onSuccess,
  beforeGoogleRedirect,
  stayOnPage = false,
}: {
  /** Where to land once signed in. */
  callbackURL: string;
  onSuccess?: () => void;
  beforeGoogleRedirect?: () => void;
  /** Password sign-in only refreshes the current page instead of navigating. */
  stayOnPage?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <SignInWithGoogle
        callbackURL={callbackURL}
        beforeRedirect={beforeGoogleRedirect}
      />
      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase tracking-wide">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>
      <SignInForm
        redirectTo={stayOnPage ? undefined : callbackURL}
        onSuccess={onSuccess}
      />
    </div>
  );
}
