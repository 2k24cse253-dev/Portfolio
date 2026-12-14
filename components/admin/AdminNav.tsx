"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/messages", label: "Messages" },
];

export default function AdminNav({ unread = 0 }: { unread?: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-rose/15 text-cream shadow-[inset_0_0_0_1px_rgba(255,45,85,0.35)]"
                : "text-muted hover:bg-white/[0.04] hover:text-cream"
            }`}
          >
            {link.label}
            {link.label === "Messages" && unread > 0 && (
              <span className="rounded-full bg-rose px-2 py-0.5 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
