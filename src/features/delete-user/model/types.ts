import type { Route } from "next";
import type { User } from "@/core/domain/entities/user";

export type Payload = {
  user: Pick<User, "id" | "name">;
  redirectTo?: Route;
};
