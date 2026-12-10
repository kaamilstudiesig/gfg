import type { Metadata } from "next";
import Link from "next/link";
import { Nunito, Source_Sans_3 } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import { topics } from "@/lib/topics";
import "./globals.css";

const nunito = Nunito({ variable: "--font-body", subsets: ["latin"] });
const sourceSans = Source_Sans_3({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "AlgoNotes", template: "%s - AlgoNotes" },
  description: "Bio inspired algorithms explained: genetic algorithms, particle swarms, ant colonies, cuckoo search, grey wolves, cellular and gene expression algorithms.",
};

const nav = [{ id: "bis", title: "Bio Inspired Systems", items: topics.map((t) => ({ slug: t.slug, nav: t.nav })) }];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} ${sourceSans.variable}`}>
        <header className="header">
          <div className="header-main">
            <div className="hm-left">
              <Link href="/" className="header-logo" aria-label="Home">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" width={48} height={26} />
              </Link>
              <button type="button" className="hm-icon" aria-label="Search">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <ul className="hm-nav">
              {["Courses", "Tutorials", "Practice", "Jobs"].map((t) => (
                <li key={t}>
                  <button type="button">
                    {t}
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            <div className="hm-right">
              <button type="button" className="hm-icon hm-theme" aria-label="Dark mode">
                <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                  <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
                <span className="hm-dot" />
              </button>
              <button type="button" className="hm-icon" aria-label="Notifications">
                <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                  <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
              <button type="button" className="hm-signin">
                Sign In
              </button>
            </div>
          </div>
          <nav className="header-strip" aria-label="Topics">
            <ul>
              <li className="hs-chev" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link href={`/p/${t.slug}/`}>{t.short}</Link>
                </li>
              ))}
              <li className="hs-chev" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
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
