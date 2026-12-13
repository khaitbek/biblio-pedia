"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Couldn't sign out");
        return;
      }
      router.push("/");
      router.refresh();
    });
  }

  return (
    <Button variant="outline" disabled={pending} onClick={handleClick}>
      <LogOut />
      Sign out
    </Button>
  );
}
