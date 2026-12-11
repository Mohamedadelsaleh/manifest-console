"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Overview" },
  { href: "/voyages", label: "Voyages" },
  { href: "/containers", label: "Containers" },
  { href: "/exceptions", label: "Exceptions" },
  { href: "/bookings", label: "Bookings" },
  { href: "/ports", label: "Ports" },
];

export function TopBar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="deck-bar sticky top-0 z-40 border-b-2 border-accent">
      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <Link href="/" className="group flex items-center gap-2.5 focus-ring rounded">
          <span aria-hidden className="relative grid h-7 w-7 place-items-center">
            <span className="absolute inset-0 rounded-[7px] bg-accent" />
            <span className="absolute left-1.5 top-1.5 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--accent-ink)]" />
            <span className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent-ink)]" />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">Manifest</span>
        </Link>

        <span className="hidden h-5 w-px bg-white/15 lg:block" />
        <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-white/45 lg:block">
          Voyage operations
        </span>

        <nav aria-label="Sections" className="ml-auto hidden items-center gap-0.5 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`focus-ring relative rounded-md px-2.5 py-1.5 text-[13px] font-semibold transition-colors ${
                isActive(l.href) ? "text-white" : "text-white/60 hover:text-white"
              }`}
            >
              {l.label}
              {isActive(l.href) && (
                <span className="absolute inset-x-2.5 -bottom-[9px] h-[2px] rounded-full bg-accent" />
              )}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/70 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)]" />
            Live
          </span>
          <ThemeToggle />
        </div>
      </div>

      <div className="relative md:hidden">
        <nav
          aria-label="Sections"
          className="scroll-thin flex snap-x snap-mandatory gap-1 overflow-x-auto px-3 pb-2 pr-14 [mask-image:linear-gradient(to_right,#000_0,#000_calc(100%-34px),transparent_100%)]"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`focus-ring shrink-0 snap-start rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold ${
                isActive(l.href) ? "bg-white/10 text-white" : "text-white/55"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <span aria-hidden className="w-6 shrink-0" />
        </nav>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-r from-transparent to-[var(--deck)]"
        />
      </div>
    </header>
  );
}
