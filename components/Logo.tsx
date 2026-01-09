import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="text-lg font-semibold tracking-tight text-white">
      Gera<span className="text-indigo-400">.</span>
    </Link>
  );
}
