import Image from "next/image";
import { cn } from "@/lib/utils";
import { PersonInitials } from "./initials";

/** Round profile picture, falling back to the person's initials. */
export function PersonAvatar({
  name,
  image,
  size = 32,
  className,
}: {
  name: string;
  image: string | null | undefined;
  /** Diameter in px. */
  size?: number;
  className?: string;
}) {
  return (
    // A span, so it can sit inside inline content such as a paragraph.
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-full bg-muted",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {image?.startsWith("https://") ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes={`${size}px`}
          className="object-cover"
        />
      ) : (
        <PersonInitials name={name} />
      )}
    </span>
  );
}
