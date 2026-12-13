import { cache } from "react";
import { sessionAdapter } from "@/composition";

/** The signed-in user for this request, or null. */
export const getCurrentUser = cache(async () => {
  const session = await sessionAdapter.getSession();
  return session.isOk() ? session.value.user : null;
});
