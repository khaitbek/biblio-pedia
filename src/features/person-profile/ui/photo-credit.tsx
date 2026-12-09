import type { ImageCredit } from "@/core/domain/entities/user";

/** Licence attribution for third-party photos, e.g. "Photo: Jane Doe · CC BY-SA 4.0". */
export function PhotoCredit({ credit }: { credit: ImageCredit }) {
  const link = "underline underline-offset-2 hover:text-foreground";
  return (
    <p className="text-xs text-muted-foreground">
      Photo:{" "}
      <a
        href={credit.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        {credit.creator || "Wikimedia Commons"}
      </a>
      {" · "}
      {credit.licenseUrl ? (
        <a
          href={credit.licenseUrl}
          target="_blank"
          rel="noopener noreferrer license"
          className={link}
        >
          {credit.license}
        </a>
      ) : (
        credit.license
      )}
    </p>
  );
}
