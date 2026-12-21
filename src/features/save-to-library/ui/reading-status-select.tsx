"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  READING_STATUS_LABELS,
  READING_STATUSES,
  type ReadingStatus,
} from "@/core/domain/entities/library";
import { setReadingStatus } from "../api/actions";

export function ReadingStatusSelect({
  bookId,
  name,
  status,
}: {
  bookId: string;
  name: string;
  status: ReadingStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [current, setCurrent] = useOptimistic(status);

  function handleChange(value: string) {
    const next = value as ReadingStatus;
    startTransition(async () => {
      setCurrent(next);
      const result = await setReadingStatus({ bookId, status: next });
      if (!result.success) toast.error(result.error);
    });
  }

  return (
    <Select value={current} onValueChange={handleChange} disabled={pending}>
      <SelectTrigger
        size="sm"
        className="w-full"
        aria-label={`Reading status of ${name}`}
      >
        <SelectValue>{READING_STATUS_LABELS[current]}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper">
        {READING_STATUSES.map((option) => (
          <SelectItem key={option} value={option}>
            {READING_STATUS_LABELS[option]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
