import { permanentRedirect } from "next/navigation";
import { personHref } from "@/lib/routes";

/** Kept so old links keep working; profiles live at /people/[personId]. */
export default async function Page({
  params,
}: {
  params: Promise<{ influencerId: string }>;
}) {
  const { influencerId } = await params;
  permanentRedirect(personHref(influencerId));
}
