import { err, ok, type Result } from "neverthrow";
import type { UserRepository } from "../application/ports/user";
import { type Person, PUBLIC_ROLES, toPerson } from "../domain/entities/person";
import type { User, UserRole } from "../domain/entities/user";

export interface SearchPeopleQuery {
  search?: string;
  /** Roles to include; empty means every role with a public profile. */
  roles?: readonly UserRole[number][];
  /** 1-based. */
  page: number;
  pageSize: number;
}

export interface SearchPeopleResult {
  people: Person[];
  page: number;
  hasNextPage: boolean;
}

export class SearchPeopleUseCase {
  constructor(private readonly userRepository: UserRepository<User>) {}

  async execute({
    search,
    roles = [],
    page,
    pageSize,
  }: SearchPeopleQuery): Promise<Result<SearchPeopleResult, string>> {
    // Never let the public directory list roles without a public profile.
    const requested = roles.filter((role) => PUBLIC_ROLES.includes(role));
    const safePage = Math.max(1, page);

    const result = await this.userRepository.findByRole({
      role: (requested.length > 0 ? requested : PUBLIC_ROLES) as User["role"],
      search: search?.trim() || undefined,
      // One extra row tells us whether there's a next page without a count query.
      limit: pageSize + 1,
      offset: (safePage - 1) * pageSize,
    });
    if (result.isErr()) return err(result.error);

    return ok({
      people: result.value.slice(0, pageSize).map(toPerson),
      page: safePage,
      hasNextPage: result.value.length > pageSize,
    });
  }
}
