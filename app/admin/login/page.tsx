import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Вход в админку", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <form action="/api/admin/login" method="post" className="card p-6">
          <h1 className="text-[22px] font-extrabold">Вход в админку</h1>
          <p className="mt-1 text-[13px] text-muted">Доступ только для владельца сервиса.</p>

          <label htmlFor="password" className="mt-5 block text-[13px] font-medium text-ink">
            Пароль
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            className="mt-1.5 h-12 w-full rounded-[12px] border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-accent"
          />

          {error && (
            <p className="mt-3 rounded-[10px] bg-warn-soft px-3 py-2 text-[13px] text-warn">
              Неверный пароль. Попробуйте ещё раз.
            </p>
          )}

          <button type="submit" className="btn btn-primary mt-4 w-full">
            Войти
          </button>
        </form>
        <p className="mt-4 text-center text-[12px] text-muted">
          Пароль хранится в переменной окружения ADMIN_PASSWORD на сервере.
        </p>
      </div>
    </div>
  );
}
