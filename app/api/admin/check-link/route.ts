import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { url?: string };
  const raw = (body.url ?? "").trim();
  if (!raw) return NextResponse.json({ error: "пустая ссылка" }, { status: 400 });

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "это не похоже на адрес (нужно начинать с https://)" }, { status: 400 });
  }
  if (!["http:", "https:"].includes(target.protocol)) {
    return NextResponse.json({ error: "нужен адрес http:// или https://" }, { status: 400 });
  }

  try {
    const res = await fetch(target.toString(), {
      redirect: "manual",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    const location = res.headers.get("location") ?? "";
    return NextResponse.json({ ok: true, status: res.status, location });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) });
  }
}
