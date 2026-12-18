"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, AlertOctagon, LogOut } from "lucide-react";
import { Logo, LegalDisclaimer } from "@/components";
import { clearToken } from "@/lib/api";

const nav = [
  { href: "/dashboard", match: ["/dashboard", "/contracts"], label: "Contratos", icon: LayoutDashboard },
  { href: "/discrepancies", match: ["/discrepancies"], label: "Discrepancias", icon: AlertOctagon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearToken();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="app">
      <header className="app-bar">
        <div className="wrap app-bar__inner">
          <Link href="/dashboard" className="app-bar__brand" aria-label="D4TA Shield: ir a Contratos">
            <Logo size="sm" />
          </Link>
          <nav className="app-nav" aria-label="Principal">
            {nav.map(({ href, match, label, icon: Icon }) => {
              const active = match.some((m) => pathname === m || pathname.startsWith(m + "/"));
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}>
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={logout} className="btn btn--quiet btn--sm app-bar__logout">
            <LogOut className="h-4 w-4" aria-hidden />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main id="main" className="app-main">
        <div className="wrap app-stack">
          <LegalDisclaimer compact />
          {children}
        </div>
      </main>
    </div>
  );
}
