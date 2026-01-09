import Link from "next/link";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-base text-white">
      <div className="container-page flex min-h-screen items-center justify-center">
        <div className="card w-full max-w-md p-8">
          <div className="space-y-2">
            <Link href="/" className="text-sm text-white/60">
              ← Back to home
            </Link>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="text-sm text-white/60">{subtitle}</p>
          </div>
          <div className="mt-6 space-y-4">{children}</div>
          <div className="mt-6 text-center text-sm text-white/60">{footer}</div>
        </div>
      </div>
    </div>
  );
}
