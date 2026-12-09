import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/widgets/sidebar";
import { auth } from "@/lib/auth";

export default async function AdminLayout({
  children,
  sheet,
  breadcrumb,
}: {
  children: React.ReactNode;
  sheet: React.ReactNode;
  breadcrumb: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  return (
    <>
      <SidebarProvider>
        <AppSidebar />
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 px-2 pt-2">
            <SidebarTrigger />
            {breadcrumb}
          </div>
          <div className="p-6 w-full">{children}</div>
        </main>
        {sheet}
      </SidebarProvider>
    </>
  );
}
