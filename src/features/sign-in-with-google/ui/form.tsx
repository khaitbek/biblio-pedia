"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SignInWithGoogle } from "@/core/use-cases/SignInWithGoogle";
import { onboardingHref } from "@/lib/routes";
import { GoogleIcon } from "./google-icon";

export function Form({
  callbackURL = "/",
  label = "Continue with Google",
  beforeRedirect,
}: {
  /** Where to land after signing in. New users go through onboarding first. */
  callbackURL?: string;
  label?: string;
  /** Runs right before leaving for Google, e.g. to remember what to save. */
  beforeRedirect?: () => void;
}) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    beforeRedirect?.();
    const result = await new SignInWithGoogle().execute({
      callbackURL,
      newUserCallbackURL: onboardingHref(callbackURL),
    });
    if (result.isErr()) {
      toast.error(result.error.message);
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      className="w-full"
      variant="outline"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
      {label}
    </Button>
  );
}
