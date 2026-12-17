import type { User } from "@/core/domain/entities/user";

export type ManagedUser = Pick<User, "id" | "name" | "image" | "role"> & {
  email: string | null;
  bio: string | null;
  industry: string | null;
};

export type Payload = {
  user: ManagedUser;
};
