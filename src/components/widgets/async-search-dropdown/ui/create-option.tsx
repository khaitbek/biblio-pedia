import { PlusIcon } from "lucide-react";
import type * as React from "react";
import { FieldLabel } from "@/components/ui/field";

export type CreatedEntity<T> = T | null | undefined;

export type CreateOptionProps<T> =
  | {
      shouldProvideCreateOption?: false;
      createButtonLabel?: never;
      handleCreateNewEntity?: never;
    }
  | {
      shouldProvideCreateOption: true;
      createButtonLabel: string;
      handleCreateNewEntity: () => Promise<CreatedEntity<T>> | CreatedEntity<T>;
    };

export function DropdownHeader({
  id,
  label,
  createButtonLabel,
  onCreate,
  disabled,
}: {
  id?: string;
  label?: React.ReactNode;
  createButtonLabel?: string;
  onCreate?: () => void;
  disabled?: boolean;
}) {
  if (!label && !createButtonLabel) return null;

  return (
    <div className="flex items-center justify-between gap-3">
      {label ? <FieldLabel htmlFor={id}>{label}</FieldLabel> : <span />}
      {createButtonLabel && (
        <button
          type="button"
          onClick={onCreate}
          disabled={disabled}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-blue-600 underline-offset-4 hover:underline disabled:pointer-events-none disabled:opacity-50 dark:text-blue-400"
        >
          <PlusIcon className="size-3.5" />
          {createButtonLabel}
        </button>
      )}
    </div>
  );
}
