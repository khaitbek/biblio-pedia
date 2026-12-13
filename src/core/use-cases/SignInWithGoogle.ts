import { err, ok, type Result } from "neverthrow";
import { authClient } from "@/lib/auth-client";

export interface SignInWithGoogleInput {
  /** Where to land after signing in. */
  callbackURL: string;
  /** Where to land the first time, when the account was just created. */
  newUserCallbackURL?: string;
}

/**
 * Starts Google sign-in. First-time users are signed up automatically.
 * On success the browser leaves for Google, so this only resolves on failure
 * to start the flow.
 */
export class SignInWithGoogle {
  async execute({
    callbackURL,
    newUserCallbackURL,
  }: SignInWithGoogleInput): Promise<Result<void, Error>> {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL,
      newUserCallbackURL,
      errorCallbackURL: "/login",
    });
    if (result.error)
      return err(
        new Error(
          result.error.message ??
            "Failed to sign in with Google due to a failure of the Google Provider!",
        ),
      );
    return ok(undefined);
  }
}
