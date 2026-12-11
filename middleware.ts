import { NextResponse, type NextRequest } from "next/server";

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

function limited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = clientIp(req);

  if (pathname === "/api/admin/login" && req.method === "POST") {
    if (limited(`login:${ip}`, 8, 10 * 60 * 1000)) {
      return new NextResponse("Слишком много попыток входа. Попробуйте через 10 минут.", {
        status: 429,
        headers: { "Retry-After": "600", "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  if (pathname.startsWith("/go/")) {
    if (limited(`go:${ip}`, 120, 60 * 1000)) {
      return new NextResponse("Слишком много переходов. Попробуйте через минуту.", {
        status: 429,
        headers: { "Retry-After": "60", "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/login", "/go/:path*"],
};
