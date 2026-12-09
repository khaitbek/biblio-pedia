import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { NavLink } from "./nav-link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md border-b py-3">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/">{SITE_NAME}</Link>
        <nav aria-label="Main" className="flex items-center gap-6">
          <NavLink href="/books">Books</NavLink>
          <NavLink href="/people">People</NavLink>
        </nav>
      </div>
    </header>
  );
}
