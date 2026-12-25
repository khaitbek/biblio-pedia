export function toPlainText(richText: string) {
  return richText
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:#{1,6}|>|[-*])\s+/gm, "")
    .replace(/\*+|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
