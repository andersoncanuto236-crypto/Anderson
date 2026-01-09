import Link from "next/link";
import { Logo } from "@/components/Logo";

export function MarketingNav() {
  return (
    <nav className="container-page flex items-center justify-between py-6">
      <Logo />
      <div className="hidden items-center gap-6 md:flex">
        <Link className="nav-link" href="#features">
          Features
        </Link>
        <Link className="nav-link" href="#how">
          How it works
        </Link>
        <Link className="nav-link" href="#pricing">
          Pricing
        </Link>
        <Link className="nav-link" href="#faq">
          FAQ
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <Link className="btn-secondary" href="/login">
          Log in
        </Link>
        <Link className="btn-primary" href="/signup">
          Start free
        </Link>
      </div>
    </nav>
  );
}
