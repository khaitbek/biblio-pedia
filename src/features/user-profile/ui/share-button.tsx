"use client";

import { Copy, Loader2, Share2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { userProfileHref } from "@/lib/routes";
import { setProfileVisibility } from "../api/actions";

export function ShareProfileButton({
  username,
  isPublic,
}: {
  username: string | null;
  isPublic: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const shared = isPublic && username !== null;

  function changeVisibility(next: boolean) {
    startTransition(async () => {
      const result = await setProfileVisibility(next).catch(() => ({
        success: false as const,
        error: "Something went wrong. Please try again.",
      }));
      if (!result.success) toast.error(result.error);
      else
        toast.success(
          next ? "Your profile is public" : "Your profile is private",
        );
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Share2 />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share your profile</DialogTitle>
          <DialogDescription>
            {shared
              ? "Anyone with this link can see your profile, reading list and favourites."
              : "Your profile is private. Make it public to let anyone with the link see your details, reading list and favourites. Your email is never shown."}
          </DialogDescription>
        </DialogHeader>
        {shared && <ProfileLink username={username} />}
        <Button
          variant={shared ? "outline" : "default"}
          disabled={pending}
          onClick={() => changeVisibility(!shared)}
        >
          {pending && <Loader2 className="animate-spin" />}
          {shared ? "Make private" : "Make public"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function ProfileLink({ username }: { username: string }) {
  const href = userProfileHref(username);
  const url = `${window.location.origin}${href}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy. Select the link and copy it instead.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          readOnly
          value={url}
          aria-label="Link to your profile"
          onFocus={(event) => event.target.select()}
        />
        <Button variant="secondary" onClick={copy}>
          <Copy />
          Copy
        </Button>
      </div>
      <Link
        href={href}
        className="w-fit text-sm font-medium underline-offset-4 hover:underline"
      >
        See what others see
      </Link>
    </div>
  );
}
