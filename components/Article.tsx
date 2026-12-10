import Link from "next/link";
import type { ReactNode } from "react";
import Figure from "@/components/Figure";
import CodeLab from "@/components/CodeLab";
import MathText from "@/components/MathText";
import { aiContext } from "@/lib/aiContext";
import programs from "@/lib/programs.json";
import { topics, type Block, type Topic } from "@/lib/topics";

const UPDATED = "10 Dec, 2026";

// **bold**, `code`, *italic* and $inline math$ inside article text
function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\$(.+?)\$|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={m.index}>{m[1]}</strong>);
    else if (m[2]) parts.push(<code key={m.index}>{m[2]}</code>);
    else if (m[3]) parts.push(<MathText key={m.index} tex={m[3]} />);
    else parts.push(<em key={m.index}>{m[4]}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (typeof b === "string")
          return (
            <p key={i}>
              <Rich text={b} />
            </p>
          );
        if ("ul" in b)
          return (
            <ul key={i}>
              {b.ul.map((t, j) => (
                <li key={j}>
                  <Rich text={t} />
                </li>
              ))}
            </ul>
          );
        if ("ol" in b)
          return (
            <ol key={i}>
              {b.ol.map((t, j) => (
                <li key={j}>
                  <Rich text={t} />
                </li>
              ))}
            </ol>
          );
        if ("note" in b)
          return (
            <blockquote key={i}>
              <p>
                <strong>Note: </strong>
                <Rich text={b.note} />
              </p>
            </blockquote>
          );
        if ("math" in b)
          return (
            <div key={i} className="math-block">
              {b.math.map((line) => (
                <p key={line}>
                  <MathText tex={line} />
                </p>
              ))}
            </div>
          );
        return (
          <div key={i} className="table-wrap">
            <table>
              <thead>
                <tr>
                  {b.table[0].map((h, k) => (
                    <th key={k}>
                      <Rich text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.table.slice(1).map((row, r) => (
                  <tr key={r}>
                    {row.map((c, k) => (
                      <td key={k}>
                        <Rich text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}

const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function Article({ t }: { t: Topic }) {
  const index = topics.findIndex((x) => x.slug === t.slug);
  const prev = topics[index - 1];
  const next = topics[index + 1];
  const related = topics.filter((x) => x.slug !== t.slug);
  const program = (programs as Record<string, { code: string; input: string; output: string } | undefined>)[t.slug];

  return (
    <div className="article-page">
      <article className="article">
        <div className="article-title">
          <h1>{t.title}</h1>
        </div>
        <div className="article-meta">
          <span>Last Updated : {UPDATED}</span>
          <span>Lab Experiment {t.lab}</span>
        </div>

        <div className="article-content">
          <Blocks blocks={t.intro} />
          <Figure spec={t.figure} />

          <div className="toc">
            <p className="toc-title">Table of Content</p>
            <ul>
              {t.sections.map((s) => (
                <li key={s.h}>
                  <a href={`#${anchor(s.h)}`}>{s.h}</a>
                </li>
              ))}
              {program && (
                <li>
                  <a href="#python-implementation">Python Implementation</a>
                </li>
              )}
            </ul>
          </div>

          {t.sections.map((s) => (
            <section key={s.h}>
              <h2 id={anchor(s.h)}>{s.h}</h2>
              <Blocks blocks={s.blocks} />
            </section>
          ))}

          {program && (
            <section>
              <h2 id="python-implementation">Python Implementation</h2>
              <CodeLab topic={t.title} context={aiContext[t.slug] ?? ""} code={program.code} input={program.input} output={program.output} />
            </section>
          )}
        </div>

        <nav className="pager" aria-label="Previous and next article">
          {prev ? (
            <Link href={`/p/${prev.slug}/`} className="pager-link">
              <span>Previous Article</span>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/p/${next.slug}/`} className="pager-link right">
              <span>Next Article</span>
              {next.title}
            </Link>
          )}
        </nav>
      </article>

      <aside className="rightbar">
        <div className="rb-card">
          <p className="rb-title">Related Articles</p>
          <ul>
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/p/${r.slug}/`}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
