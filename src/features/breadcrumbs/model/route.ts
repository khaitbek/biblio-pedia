export interface Crumb {
  label: string;
  /** Omitted for the current page and for segments with no page of their own. */
  href?: string;
}

type Awaitable<T> = T | Promise<T>;

export interface BreadcrumbMatch {
  /** Values of `:param` segments in the pattern. */
  params: Record<string, string>;
  /** Segments matched by a trailing `...` in the pattern. */
  rest: string[];
}

export interface BreadcrumbRoute {
  /**
   * Path segments relative to the breadcrumb root. A segment is static
   * ("books"), a param (":bookId"), or — last only — "..." matching one or
   * more further segments. When several routes match, the first one wins.
   */
  pattern: readonly string[];
  /** Static label, or a resolver; return null to leave the crumb out. */
  label:
    | string
    | ((match: BreadcrumbMatch) => Awaitable<string | null | undefined>);
  /** Set false when the path has no page (e.g. /admin/new). */
  linkable?: boolean;
}

function matchPattern(
  pattern: readonly string[],
  segments: readonly string[],
): BreadcrumbMatch | null {
  const hasRest = pattern.at(-1) === "...";
  const fixed = hasRest ? pattern.slice(0, -1) : pattern;
  if (
    hasRest ? segments.length <= fixed.length : segments.length !== fixed.length
  )
    return null;

  const params: Record<string, string> = {};
  for (const [i, part] of fixed.entries()) {
    if (part.startsWith(":")) params[part.slice(1)] = segments[i];
    else if (part !== segments[i]) return null;
  }
  return { params, rest: segments.slice(fixed.length) };
}

/**
 * One crumb per URL prefix that a route describes: /people/x/books yields
 * crumbs for /people, /people/x and /people/x/books. Unknown prefixes and
 * labels that fail to resolve are skipped, never guessed.
 */
export async function resolveBreadcrumbs({
  segments,
  routes,
  root,
}: {
  segments: readonly string[];
  routes: readonly BreadcrumbRoute[];
  root: Crumb & { href: string };
}): Promise<Crumb[]> {
  const base = root.href.replace(/\/$/, "");
  const crumbs = await Promise.all(
    segments.map(async (_, i): Promise<Crumb | null> => {
      const prefix = segments.slice(0, i + 1);
      for (const route of routes) {
        const match = matchPattern(route.pattern, prefix);
        if (!match) continue;
        const label =
          typeof route.label === "string"
            ? route.label
            : await Promise.resolve(route.label(match)).catch(() => null);
        if (!label) return null;
        const isLast = i === segments.length - 1;
        return {
          label,
          href:
            isLast || route.linkable === false
              ? undefined
              : `${base}/${prefix.map(encodeURIComponent).join("/")}`,
        };
      }
      return null;
    }),
  );
  return [root, ...crumbs.filter((crumb): crumb is Crumb => crumb !== null)];
}
