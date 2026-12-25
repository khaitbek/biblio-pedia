import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  FAVOURITE_KINDS,
  READING_STATUSES,
} from "@/core/domain/entities/library";
import {
  MAX_RATING,
  MIN_RATING,
  REVIEW_TARGET_KINDS,
} from "@/core/domain/entities/review";
import { type ImageCredit, USER_ROLES } from "@/core/domain/entities/user";
import type { Gender } from "@/core/domain/entities/user-profile";

export const roleEnum = pgEnum("user_role", USER_ROLES);
export const favouriteKindEnum = pgEnum("favourite_kind", FAVOURITE_KINDS);
export const readingStatusEnum = pgEnum("reading_status", READING_STATUSES);
export const reviewTargetEnum = pgEnum("review_target", REVIEW_TARGET_KINDS);

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  bio: text("bio"),
  image: text("image"),
  imageCredit: jsonb("image_credit").$type<ImageCredit>(),
  industry: text("industry"),
  role: roleEnum("role").array().notNull().default(sql`'{USER}'::user_role[]`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  isPublic: boolean("is_public").notNull().default(false),
  gender: text("gender").$type<Gender>(),
  location: text("location"),
  website: text("website"),
  interests: text("interests"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("sessions_userId_idx").on(table.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("accounts_userId_idx").on(table.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verifications_identifier_idx").on(table.identifier)],
);

export const books = pgTable("books", {
  id: uuid("id").notNull().defaultRandom().primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  coverImage: text("cover_image").notNull(),
  description: text("description").notNull(),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const recommendations = pgTable(
  "recommendations",
  {
    id: uuid("id").notNull().defaultRandom(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id),
    quote: text("quote").notNull(),
    sourceUrl: text("source_url").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.bookId, t.authorId] }),
    index("recommendations_book_id_idx").on(t.bookId),
    index("recommendations_author_id_idx").on(t.authorId),
  ],
);

/** Books a user wants to read, collected as they browse. */
export const readingListItems = pgTable(
  "reading_list_items",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    status: readingStatusEnum("status").notNull().default("TO_READ"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.bookId] }),
    index("reading_list_items_user_id_idx").on(t.userId),
    index("reading_list_items_book_id_idx").on(t.bookId),
  ],
);

export const favouriteBooks = pgTable(
  "favourite_books",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.bookId] })],
);

/**
 * People a user marked as favourite. `kind` says in which capacity, since a
 * person can be both an author and an influencer.
 */
export const favouritePeople = pgTable(
  "favourite_people",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: favouriteKindEnum("kind").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.personId, t.kind] }),
    index("favourite_people_user_id_idx").on(t.userId),
  ],
);

/**
 * Reader reviews. Each row reviews exactly one book or one author (the other
 * column is null), and a user has at most one review per book/author.
 */
export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetKind: reviewTargetEnum("target_kind").notNull(),
    bookId: uuid("book_id").references(() => books.id, {
      onDelete: "cascade",
    }),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (t) => [
    uniqueIndex("reviews_user_book_idx").on(t.userId, t.bookId),
    uniqueIndex("reviews_user_author_idx").on(t.userId, t.authorId),
    index("reviews_book_id_idx").on(t.bookId),
    index("reviews_author_id_idx").on(t.authorId),
    check(
      "reviews_one_target",
      sql`(${t.targetKind} = 'BOOK' and ${t.bookId} is not null and ${t.authorId} is null) or (${t.targetKind} = 'AUTHOR' and ${t.authorId} is not null and ${t.bookId} is null)`,
    ),
    check(
      "reviews_rating_range",
      sql`${t.rating} between ${sql.raw(String(MIN_RATING))} and ${sql.raw(String(MAX_RATING))}`,
    ),
  ],
);

// Relations
export const userRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  authoredBooks: many(books),
  recommendations: many(recommendations),
  readingList: many(readingListItems),
}));

export const readingListItemsRelations = relations(
  readingListItems,
  ({ one }) => ({
    user: one(users, {
      fields: [readingListItems.userId],
      references: [users.id],
    }),
    book: one(books, {
      fields: [readingListItems.bookId],
      references: [books.id],
    }),
  }),
);

export const favouriteBooksRelations = relations(favouriteBooks, ({ one }) => ({
  book: one(books, {
    fields: [favouriteBooks.bookId],
    references: [books.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  reviewer: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const favouritePeopleRelations = relations(
  favouritePeople,
  ({ one }) => ({
    person: one(users, {
      fields: [favouritePeople.personId],
      references: [users.id],
    }),
  }),
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
  users: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  users: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  author: one(users, {
    fields: [books.authorId],
    references: [users.id],
  }),
  categories: many(categoriesToBooks),
  recommendations: many(recommendations),
}));

export const recommendationsRelations = relations(
  recommendations,
  ({ one }) => ({
    book: one(books, {
      fields: [recommendations.bookId],
      references: [books.id],
    }),
    author: one(users, {
      fields: [recommendations.authorId],
      references: [users.id],
    }),
  }),
);

export const categoryRelations = relations(categories, ({ many }) => ({
  books: many(categoriesToBooks),
}));

export const categoriesToBooks = pgTable(
  "categories_to_books",
  {
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id),
  },
  (t) => [primaryKey({ columns: [t.bookId, t.categoryId] })],
);

export const categoriesToBooksRelations = relations(
  categoriesToBooks,
  ({ one }) => ({
    category: one(categories, {
      fields: [categoriesToBooks.categoryId],
      references: [categories.id],
    }),
    book: one(books, {
      fields: [categoriesToBooks.bookId],
      references: [books.id],
    }),
  }),
);
