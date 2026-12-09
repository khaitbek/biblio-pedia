import { Header } from "@/components/widgets/header";

export default function PublicLayout({
  children,
  breadcrumb,
}: Readonly<{
  children: React.ReactNode;
  breadcrumb: React.ReactNode;
}>) {
  return (
    <>
      {/* Header and breadcrumbs stick together so the trail stays visible. */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md">
        <Header />
        {breadcrumb}
      </div>
      <main>{children}</main>
    </>
  );
}
