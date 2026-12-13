import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { NavLink } from "./nav-link";
import { UserButton } from "./user-button";

export function Header() {
  return (
    <header className="border-b py-3">
      <div className="container mx-auto flex items-center justify-between gap-6">
        <Link href="/">{SITE_NAME}</Link>
        <div className="flex items-center gap-6">
          <nav aria-label="Main" className="flex items-center gap-6">
            <NavLink href="/books">Books</NavLink>
            <NavLink href="/people">People</NavLink>
          </nav>
          <UserButton />
        </div>
      </div>
    </header>
  );
}
