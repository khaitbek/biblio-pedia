import { EntityLink } from "@/components/widgets/entity-link";
import { RoleBadge } from "@/components/widgets/user";
import {
  type AuthorUser,
  isAdminUser,
  type User,
} from "@/core/domain/entities/user";
import { formatHttpDate } from "@/lib/utils";
import type { ColumnDef } from "@tanstack/react-table";
import { Pen, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type ManagedUser, useEditUserStore } from "@/features/edit-user";
import { useDeleteUserStore } from "@/features/delete-user";

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const user = row.original;

      return (
        <EntityLink
          title={user.name}
          as={`/admin/users/${user.id}`}
          href="/admin/users/[userId]"
          imageUrl={user.image}
          avatarFallback
        />
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = (row.original as unknown as { email?: string }).email;
      if (!email) return <span className="text-muted-foreground">—</span>;
      return <span className="text-sm">{email}</span>;
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <ul className="flex flex-wrap gap-1">
        {row.original.role.map((role) => (
          <RoleBadge key={role} role={role} />
        ))}
      </ul>
    ),
  },
  {
    accessorKey: "industry",
    header: "Industry",
    cell: ({ row }) => {
      const industry = (row.original as unknown as { industry?: string })
        .industry;
      if (!industry) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {industry
            .split(",")
            .slice(0, 3)
            .map((tag) => (
              <span
                key={tag}
                className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-sm"
              >
                {tag.trim().toLowerCase()}
              </span>
            ))}
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => formatHttpDate(row.original.createdAt),
  },
];

export const actionsColumn: ColumnDef<User> = {
  id: "actions",
  header: "Actions",
  cell: ({ row }) => {
    const user = row.original as unknown as ManagedUser;
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => useEditUserStore.getState().open({ user })}
        >
          <Pen />
          Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => useDeleteUserStore.getState().open({ user })}
        >
          <Trash />
          Delete
        </Button>
      </div>
    );
  },
};
