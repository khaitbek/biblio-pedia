"use client";

import type { Route } from "next";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";

const BOOKS_PAGE = "/books";

/**
 * Sends the search to the book catalogue: once the user pauses typing, or
 * straight away on Enter. As a plain GET form it also works without JS.
 */
export function SearchBookRoot() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const query = useDebounce(value.trim(), 500);

  useEffect(() => {
    if (!query) return;
    router.push(`${BOOKS_PAGE}?${new URLSearchParams({ q: query })}` as Route);
  }, [query, router]);

  return (
    <search>
      <Form action={BOOKS_PAGE}>
        <Input
          type="search"
          name="q"
          aria-label="Search books by title or author"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search books..."
          required
        />
      </Form>
    </search>
  );
}
