import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gera - Scripted video workflows for teams",
  description: "Generate reports and teleprompter scripts with modern workflows.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
