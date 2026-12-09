import { permanentRedirect } from "next/navigation";
import { personHref } from "@/lib/routes";

/** Kept so old links keep working; profiles live at /people/[personId]. */
export default async function Page({
  params,
}: {
  params: Promise<{ authorId: string }>;
}) {
  const { authorId } = await params;
  permanentRedirect(personHref(authorId));
}
