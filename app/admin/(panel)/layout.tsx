import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Wallet, FileText, ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { isAdmin } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard },
  { href: "/admin/offers", label: "Предложения", icon: Wallet },
  { href: "/admin/articles", label: "Статьи", icon: FileText },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <Link href="/admin">
              <Logo />
            </Link>
            <span className="hidden rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-accent sm:inline">
              админка
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Открыть сайт</span>
            </Link>
            <form action="/api/admin/logout" method="post">
              <button type="submit" className="btn btn-ghost btn-sm" aria-label="Выйти">
                <LogOut size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Выйти</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1200px] gap-6 px-4 py-6">
        <nav aria-label="Разделы админки" className="hidden w-[200px] shrink-0 md:block">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-2 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-ink hover:bg-white"
                >
                  <item.icon size={16} aria-hidden="true" className="text-muted" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <nav className="sticky bottom-0 border-t border-line bg-white md:hidden">
        <ul className="grid grid-cols-3">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted"
              >
                <item.icon size={17} aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
