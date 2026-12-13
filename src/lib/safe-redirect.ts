import type { Route } from "next";

/**
 * A `next`/callback path taken from the URL, kept only if it points inside
 * this site, so sign-in can't be used to bounce users to another domain.
 */
export function safeRedirectPath(
  value: string | string[] | null | undefined,
  fallback = "/",
): Route {
  const path = Array.isArray(value) ? value[0] : value;
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.includes("\\"))
    return fallback as Route;
  return path as Route;
}

/** `/login?next=/books/1` style links. */
export function withNext(pathname: string, next: string | null | undefined) {
  if (!next || next === "/") return pathname as Route;
  return `${pathname}?${new URLSearchParams({ next })}` as Route;
}
