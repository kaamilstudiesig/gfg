"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type NavGroup = { id: string; title: string; items: { slug: string; nav: string }[] };

const FIRST = "/";

function isActive(pathname: string, slug: string, index: number) {
  return pathname === `/p/${slug}/` || pathname === `/p/${slug}` || (index === 0 && pathname === FIRST);
}

export default function Sidebar({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const activeGroup = groups.find((g, gi) => g.items.some((p, pi) => isActive(pathname, p.slug, gi + pi)))?.id;
  const [open, setOpen] = useState<Record<string, boolean>>(() => (activeGroup ? { [activeGroup]: true } : {}));

  // close the drawer and open the current section whenever the page changes
  useEffect(() => {
    setDrawer(false);
    if (activeGroup) setOpen((o) => ({ ...o, [activeGroup]: true }));
  }, [pathname, activeGroup]);

  return (
    <>
      <button
        type="button"
        className="menu-btn"
        aria-label={drawer ? "Close menu" : "Open menu"}
        aria-expanded={drawer}
        aria-controls="leftbar"
        onClick={() => setDrawer((d) => !d)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <aside id="leftbar" className="leftbar" data-open={drawer}>
        <nav aria-label="Articles">
          <ul className="lb-list">
            {groups.map((g, gi) => {
              const isOpen = !!open[g.id];
              return (
                <li key={g.id} className="lb-group" data-open={isOpen}>
                  <button
                    type="button"
                    className="lb-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpen((o) => ({ ...o, [g.id]: !isOpen }))}
                  >
                    <span>{g.title}</span>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {isOpen && (
                    <ul className="lb-items">
                      {g.items.map((p, pi) => {
                        const active = isActive(pathname, p.slug, gi + pi);
                        return (
                          <li key={p.slug}>
                            <Link
                              href={`/p/${p.slug}/`}
                              className="lb-link"
                              aria-current={active ? "page" : undefined}
                              onClick={() => setDrawer(false)}
                            >
                              {p.nav}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </>
  );
}
