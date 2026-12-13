import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/infrastructure/api/db";
import { randomUUID } from "node:crypto";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
  }),
  emailAndPassword: {
    enabled: true,
    // Password accounts are created by admins only; the public signs up with Google.
    disableSignUp: true,
  },
  advanced: {
    database: {
      generateId: () => randomUUID(),
    },
  },
  experimental: { joins: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account",
    },
  },
  baseURL: process.env.BETTER_AUTH_URL,
});
