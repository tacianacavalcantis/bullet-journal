"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Início", icon: "🏠", mobile: true },
  { href: "/indice", label: "Índice", icon: "📑", mobile: true },
  { href: "/ano", label: "Ano", icon: "🗓️", mobile: false },
  { href: "/mes", label: "Mês", icon: "🌙", mobile: true },
  { href: "/metas", label: "Metas", icon: "🎯", mobile: true },
  { href: "/financas", label: "Finanças", icon: "💳", mobile: true },
  { href: "/trabalho", label: "Trabalho", icon: "💼", mobile: false },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({ variant }: { variant: "sidebar" | "bottom" }) {
  const pathname = usePathname();
  const items =
    variant === "bottom" ? NAV_ITEMS.filter((item) => item.mobile) : NAV_ITEMS;

  if (variant === "bottom") {
    return (
      <div className="grid grid-cols-5 items-end">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-medium transition ${
                active
                  ? "text-[#8b4a6b]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full text-base transition ${
                  active ? "bg-[#8b4a6b]/12" : ""
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <nav className="flex flex-col gap-1" aria-label="Navegação principal">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
              active
                ? "bg-[#8b4a6b]/10 font-semibold text-[#8b4a6b]"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            <span className="text-base" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
