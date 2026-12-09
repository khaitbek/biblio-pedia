const KNOWN_SOURCES: [RegExp, string][] = [
  [/(^|\.)(twitter|x)\.com$/, "X"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)goodreads\.com$/, "Goodreads"],
  [/(^|\.)amazon\.[a-z.]+$/, "Amazon"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)medium\.com$/, "Medium"],
];

/** A short, readable name for where a recommendation was made. */
export function sourceLabel(url: string) {
  let host: string;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Source";
  }
  return KNOWN_SOURCES.find(([pattern]) => pattern.test(host))?.[1] ?? host;
}
