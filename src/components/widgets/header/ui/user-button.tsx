"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import { useHydrated } from "@/hooks/use-hydrated";
import { authClient } from "@/lib/auth-client";
import { withNext } from "@/lib/safe-redirect";

/** Avatar linking to the profile when signed in, otherwise a login button. */
export function UserButton() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { data: session, isPending } = authClient.useSession();

  if (!hydrated || isPending)
    return <Skeleton className="size-8 rounded-full" />;

  if (!session)
    return (
      <Button asChild size="sm">
        <Link href={withNext("/login", pathname)}>Login</Link>
      </Button>
    );

  return (
    <Link
      href="/profile"
      aria-label="Your profile"
      className="rounded-full ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-ring"
    >
      <PersonAvatar
        name={session.user.name}
        image={session.user.image}
        size={32}
      />
    </Link>
  );
}
