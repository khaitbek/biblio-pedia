import { cn } from "@/lib/utils";

/** "Lev Nikolayevich Tolstoy" -> "LT", "Plato" -> "P". */
export function getInitials(name: string) {
  const words = name
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0];
  const last = words.length > 1 ? words[words.length - 1] : "";
  return (first.charAt(0) + last.charAt(0)).toLocaleUpperCase();
}

/**
 * Stand-in for a missing profile picture. Fills its container; the letters
 * scale with the container's width, so it works from 24px avatars to cards.
 */
export function PersonInitials({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        "@container flex size-full items-center justify-center select-none bg-muted text-muted-foreground/60",
        className,
      )}
    >
      <span
        aria-hidden
        className="text-[32cqw] leading-none font-medium tracking-wide"
      >
        {getInitials(name)}
      </span>
    </div>
  );
}
