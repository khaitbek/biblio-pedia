import { ADMIN_BREADCRUMBS, Breadcrumbs } from "@/features/breadcrumbs";

export default async function Page({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  return (
    <Breadcrumbs
      segments={segments.map(decodeURIComponent)}
      routes={ADMIN_BREADCRUMBS}
      root={{ label: "Admin", href: "/admin" }}
    />
  );
}
