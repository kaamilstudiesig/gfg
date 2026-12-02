import type { Metadata } from "next";
import Link from "next/link";
import { Nunito, Source_Sans_3 } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import { groups } from "@/lib/programs";
import "./globals.css";

const nunito = Nunito({ variable: "--font-body", subsets: ["latin"] });
const sourceSans = Source_Sans_3({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "AlgoNotes", template: "%s - AlgoNotes" },
  description: "Search, logic and game playing algorithms explained, with Python code you can copy and run.",
  icons: { icon: "/logo.png" },
};

const nav = groups.map((g) => ({ id: g.id, title: g.title, items: g.programs.map((p) => ({ slug: p.slug, nav: p.nav })) }));

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} ${sourceSans.variable}`}>
        <header className="header">
          <div className="header-main">
            <Link href="/" className="header-logo" aria-label="Home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" width={48} height={26} />
            </Link>
          </div>
          <nav className="header-strip" aria-label="Topics">
            <ul>
              {groups.map((g) => (
                <li key={g.id}>
                  <Link href={`/p/${g.programs[0].slug}/`}>{g.short}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <div className="shell">
          <Sidebar groups={nav} />
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
