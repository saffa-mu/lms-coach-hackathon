import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Coach Today · Concept prototype",
  description:
    "Coach Today: show what matters, mark it honestly, keep my place. A concept prototype for the Coach LMS student dashboard.",
};

export const viewport: Viewport = {
  themeColor: "#030303",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-bg text-text-1">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
