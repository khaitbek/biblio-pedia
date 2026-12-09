import {
  createLoader,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";
import { PUBLIC_ROLES } from "@/core/domain/entities/person";

/** URL state of the people directory: ?q=…&roles=AUTHOR,INFLUENCER&page=2 */
export const peopleSearchParams = {
  q: parseAsString.withDefault(""),
  roles: parseAsArrayOf(parseAsStringLiteral(PUBLIC_ROLES)).withDefault([]),
  page: parseAsInteger.withDefault(1),
};

export const loadPeopleSearchParams = createLoader(peopleSearchParams);

export const PEOPLE_PAGE_SIZE = 24;
