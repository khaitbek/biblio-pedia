import type { ReactNode } from "react";

export function ListSection({
  title,
  count,
  empty,
  children,
}: {
  title: string;
  count: number;
  empty?: ReactNode;
  children: ReactNode;
}) {
  if (count === 0 && !empty) return null;
  return (
    <div className="flex flex-col gap-6">
      <h2 className="flex items-baseline gap-3 text-2xl font-semibold tracking-tight">
        {title}
        <span className="text-base font-normal text-muted-foreground">
          {count}
        </span>
      </h2>
      {count === 0 ? empty : children}
    </div>
  );
}
