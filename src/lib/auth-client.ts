import { createAuthClient } from "better-auth/react";

// Same origin as the app, so no baseURL: it works in every environment.
export const authClient = createAuthClient();

/** Makes `useSession()` re-read the session, e.g. after a server-side sign-in. */
export function refreshClientSession() {
  authClient.$store.notify("$sessionSignal");
}
