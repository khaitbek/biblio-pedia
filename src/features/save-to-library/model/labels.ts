import type { LibraryList } from "@/core/domain/entities/library";

/** Button copy for each list: before and after the item is added. */
export const BUTTON_LABELS: Record<
  LibraryList,
  { add: string; added: string; toast: string }
> = {
  READING_LIST: {
    add: "Add to Reading List",
    added: "In your Reading List",
    toast: "your Reading List",
  },
  FAVOURITE_BOOKS: {
    add: "Add to favourites",
    added: "Favourite book",
    toast: "your favourite books",
  },
  FAVOURITE_AUTHORS: {
    add: "Mark as favourite author",
    added: "Favourite author",
    toast: "your favourite authors",
  },
  FAVOURITE_INFLUENCERS: {
    add: "Mark as favourite influencer",
    added: "Favourite influencer",
    toast: "your favourite influencers",
  },
};
