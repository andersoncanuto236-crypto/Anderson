"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Sparkles, FileClock, Clapperboard, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const links = [
  { href: "/app/templates", label: "Templates", icon: LayoutGrid },
  { href: "/app/generate", label: "Generate", icon: Sparkles },
  { href: "/app/history", label: "History", icon: FileClock },
  { href: "/app/teleprompter", label: "Teleprompter", icon: Clapperboard },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-base text-white">
      <header className="border-b border-white/10">
        <div className="container-page flex items-center justify-between py-5">
          <Logo />
          <Link className="btn-secondary" href="/api/auth/logout">
            Log out
          </Link>
        </div>
      </header>
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <aside className="card h-fit p-4">
          <nav className="flex flex-col gap-2">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "sidebar-link",
                  pathname.startsWith(href) && "sidebar-link-active"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}
