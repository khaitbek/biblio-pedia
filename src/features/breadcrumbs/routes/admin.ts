import { getBookById, getCategoryById, getUserById } from "@/lib/queries";
import type { BreadcrumbRoute } from "../model/route";

const userName = async ({ params }: { params: Record<string, string> }) => {
  const user = await getUserById(params.id);
  return user.isOk() ? user.value.name : null;
};

/** Breadcrumb labels for the admin panel, relative to "/admin". */
export const ADMIN_BREADCRUMBS: readonly BreadcrumbRoute[] = [
  { pattern: ["authors"], label: "Authors" },
  { pattern: ["authors", ":id"], label: userName },
  { pattern: ["books"], label: "Books" },
  {
    pattern: ["books", ":id"],
    label: async ({ params }) => (await getBookById(params.id))?.title,
  },
  { pattern: ["categories"], label: "Categories" },
  {
    pattern: ["categories", ":id"],
    label: async ({ params }) => (await getCategoryById(params.id))?.name,
  },
  { pattern: ["users"], label: "Users" },
  { pattern: ["users", ":id"], label: userName },
  { pattern: ["recommendations"], label: "Recommendations" },
  { pattern: ["new"], label: "New", linkable: false },
  { pattern: ["new", "author"], label: "Author" },
  { pattern: ["new", "book"], label: "Book" },
  { pattern: ["new", "category"], label: "Category" },
  { pattern: ["new", "recommendation"], label: "Recommendation" },
  { pattern: ["new", "user"], label: "User" },
];
