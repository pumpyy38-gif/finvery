"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CookieBar } from "./CookieBar";
import { MobileDock } from "./MobileDock";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main id="content">{children}</main>
      <Footer />
      <CookieBar />
      <MobileDock />
    </>
  );
}
