"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoginPanel } from "@/features/sign-in";

/** The login form in a modal, so signing in doesn't lose the visitor's place. */
export function SignInDialog({
  open,
  onOpenChange,
  title,
  description,
  onBeforeSignIn,
  onSignedIn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  /** Runs before the visitor leaves for Google. */
  onBeforeSignIn: () => void;
  /** Runs after an in-place (email + password) sign-in. */
  onSignedIn: () => void;
}) {
  const callbackURL =
    typeof window === "undefined"
      ? "/"
      : `${window.location.pathname}${window.location.search}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 p-6 sm:max-w-sm">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <LoginPanel
          callbackURL={callbackURL}
          stayOnPage
          beforeGoogleRedirect={onBeforeSignIn}
          onSuccess={() => {
            onBeforeSignIn();
            onOpenChange(false);
            onSignedIn();
          }}
        />
        <p className="text-center text-xs text-muted-foreground">
          New here? Continuing with Google creates your account.
        </p>
      </DialogContent>
    </Dialog>
  );
}
