import Link from "next/link";
import { Logo } from "@/components/Logo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/10 py-10">
      <div className="container-page flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <div className="flex flex-wrap items-center gap-6 text-sm text-white/60">
          <Link href="/login">Log in</Link>
          <Link href="/signup">Start free</Link>
          <span>© {new Date().getFullYear()} Gera. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
