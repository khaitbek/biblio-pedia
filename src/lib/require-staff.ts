import { staffSessionAdapter } from "@/composition";

/** For server actions without a guarded use case: fails unless an admin/editor is signed in. */
export async function requireStaff() {
  const session = await staffSessionAdapter.getSession();
  return session.isOk()
    ? { ok: true as const }
    : { ok: false as const, error: session.error };
}
