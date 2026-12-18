import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";

// Pantallas tras login: no se indexan ni se siguen sus enlaces.
export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
