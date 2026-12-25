"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/produkti", label: "Produkti" },
  { href: "/iedvesma", label: "Iedvesma" },
  { href: "/par-mani", label: "Par mani" },
];

/** Suspense: a product page rebuilt after an admin save doesn't know its URL yet; without this the whole page fails. */
export function NavLinks({ className = "" }: { className?: string }) {
  return (
    <Suspense fallback={<Links className={className} />}>
      <ActiveLinks className={className} />
    </Suspense>
  );
}

const ActiveLinks = ({ className }: { className: string }) => <Links className={className} path={usePathname()} />;

function Links({ className, path }: { className: string; path?: string }) {
  return (
    <nav aria-label="Galvenā izvēlne" className={className}>
      {LINKS.map((l) => {
        const active = path === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-white/10 text-gold-bright" : "text-white/75 hover:text-white"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
