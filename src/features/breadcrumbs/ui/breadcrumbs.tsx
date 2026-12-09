import type { Route } from "next";
import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import {
  type BreadcrumbRoute,
  type Crumb,
  resolveBreadcrumbs,
} from "../model/route";

interface Props {
  segments: readonly string[];
  routes: readonly BreadcrumbRoute[];
  root: Crumb & { href: string };
  className?: string;
}

/** Server-rendered breadcrumb for the current URL. Hidden on the root page. */
export async function Breadcrumbs({
  segments,
  routes,
  root,
  className,
}: Props) {
  const crumbs = await resolveBreadcrumbs({ segments, routes, root });
  if (crumbs.length < 2) return null;

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <Fragment key={`${i}-${crumb.label}`}>
              <BreadcrumbItem className="min-w-0">
                {isLast ? (
                  <BreadcrumbPage className="truncate max-w-[40ch]">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink asChild>
                    <Link
                      href={crumb.href as Route}
                      className="truncate max-w-[24ch]"
                    >
                      {crumb.label}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <span className={cn("truncate max-w-[24ch]")}>
                    {crumb.label}
                  </span>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
