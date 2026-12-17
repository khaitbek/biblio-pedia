import { redirect } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/widgets/sidebar";
import { QuickCreateSheet } from "@/features/quick-create/ui/sheet";
import { isStaff } from "@/core/domain/entities/user";
import { getCurrentUser } from "@/lib/current-user";

export default async function AdminLayout({
  children,
  sheet,
  breadcrumb,
}: {
  children: React.ReactNode;
  sheet: React.ReactNode;
  breadcrumb: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  // Anyone can sign up with Google; only staff manage the catalogue.
  if (!isStaff(user)) redirect("/profile");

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
        <QuickCreateSheet />
      </SidebarProvider>
    </>
  );
}
