import { Breadcrumbs, PUBLIC_BREADCRUMBS } from "@/features/breadcrumbs";

export default async function Page({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  return (
    <div className="container mx-auto px-6 pt-6">
      <Breadcrumbs
        segments={segments.map(decodeURIComponent)}
        routes={PUBLIC_BREADCRUMBS}
        root={{ label: "Home", href: "/" }}
      />
    </div>
  );
}
