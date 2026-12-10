import { redirect } from "next/navigation";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { isAdmin } from "@/lib/auth";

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
          <AdminNav />
        </nav>

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <nav className="sticky bottom-0 border-t border-line bg-white md:hidden">
        <AdminNav variant="bottom" />
      </nav>
    </div>
  );
}
