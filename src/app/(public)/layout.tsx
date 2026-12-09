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
      <Header />
      {breadcrumb}
      <main>{children}</main>
    </>
  );
}
