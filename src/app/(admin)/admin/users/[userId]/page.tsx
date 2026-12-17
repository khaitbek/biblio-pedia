import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { TypographyH2 } from "@/components/ui/typography";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import { RoleBadge } from "@/components/widgets/user";
import { sessionAdapter, userRepository } from "@/composition";
import { isAdminUser, type User } from "@/core/domain/entities/user";
import { DeleteUser } from "@/features/delete-user";
import { EditUser, type ManagedUser } from "@/features/edit-user";
import { formatHttpDate } from "@/lib/utils";
import { UserActions } from "./_components/actions";

export default async function Page({
  params,
}: {
  params: Promise<{ userId: User["id"] }>;
}) {
  const { userId } = await params;
  const result = await userRepository.findById(userId);
  if (result.isErr()) notFound();

  const user = result.value as unknown as ManagedUser & Pick<User, "createdAt">;
  const session = await sessionAdapter.getSession();
  const canManage = session.isOk() && isAdminUser(session.value.user);

  return (
    <section className="space-y-8">
      <Link
        href="/admin/users"
        className={buttonVariants({ variant: "secondary" })}
      >
        <ArrowLeft className="mr-2 inline-block h-4 w-4" />
        Back to users
      </Link>

      <div className="flex flex-wrap items-start gap-6">
        <PersonAvatar name={user.name} image={user.image} size={96} />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <TypographyH2>{user.name}</TypographyH2>
          <ul className="flex flex-wrap gap-1">
            {user.role.map((role) => (
              <RoleBadge key={role} role={role} />
            ))}
          </ul>
          {canManage && <UserActions user={user} />}
        </div>
      </div>

      <dl className="grid max-w-2xl grid-cols-[max-content_1fr] gap-x-8 gap-y-3 text-sm">
        <Detail label="Email" value={user.email} />
        <Detail label="Industry" value={user.industry} />
        <Detail label="Bio" value={user.bio} />
        <Detail label="Joined" value={formatHttpDate(user.createdAt)} />
      </dl>

      {canManage && (
        <>
          <EditUser />
          <DeleteUser />
        </>
      )}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-line break-words">{value || "—"}</dd>
    </>
  );
}
