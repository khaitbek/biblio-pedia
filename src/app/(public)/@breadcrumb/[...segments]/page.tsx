import { Breadcrumbs, PUBLIC_BREADCRUMBS } from "@/features/breadcrumbs";

export default async function Page({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  return (
    <div className="container mx-auto border-b px-6 py-3 empty:hidden">
      <Breadcrumbs
        segments={segments.map(decodeURIComponent)}
        routes={PUBLIC_BREADCRUMBS}
        root={{ label: "Home", href: "/" }}
      />
    </div>
  );
}
