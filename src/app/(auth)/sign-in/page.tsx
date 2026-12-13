import { permanentRedirect } from "next/navigation";

/** Kept so old links keep working; sign-in lives at /login. */
export default function Page() {
  permanentRedirect("/login");
}
