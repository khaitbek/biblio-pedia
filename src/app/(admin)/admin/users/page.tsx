import { sessionAdapter } from "@/composition";
import { isAdminUser } from "@/core/domain/entities/user";
import { DeleteUser } from "@/features/delete-user";
import { EditUser } from "@/features/edit-user";
import { Table } from "./_components/table";

export const metadata = {
  title: "Users",
  description: "Manage users",
};

export default async function Users() {
  const session = await sessionAdapter.getSession();
  const canManage = session.isOk() && isAdminUser(session.value.user);

  return (
    <section>
      <Table canManage={canManage} />
      {canManage && (
        <>
          <EditUser />
          <DeleteUser />
        </>
      )}
    </section>
  );
}
