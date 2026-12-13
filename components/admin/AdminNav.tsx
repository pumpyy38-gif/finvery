"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Wallet, FileText, MessageSquare } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard },
  { href: "/admin/offers", label: "Предложения", icon: Wallet },
  { href: "/admin/articles", label: "Статьи", icon: FileText },
  { href: "/admin/reviews", label: "Отзывы", icon: MessageSquare },
];

export function AdminNav({ variant = "side" }: { variant?: "side" | "bottom" }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  if (variant === "bottom") {
    return (
      <ul className="grid grid-cols-4">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                isActive(item.href) ? "text-accent" : "text-muted"
              }`}
            >
              <item.icon size={17} aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="space-y-1">
      {NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors ${
                active ? "bg-white text-accent shadow-rest" : "text-ink hover:bg-white"
              }`}
            >
              <item.icon size={16} aria-hidden="true" className={active ? "text-accent" : "text-muted"} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
