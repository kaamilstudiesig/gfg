import Link from "next/link";
import type { ReactNode } from "react";
import CopyButton from "@/components/CopyButton";
import Figure from "@/components/Figure";
import { highlight, outputParts, readProgram, type OutputPart } from "@/lib/code";
import PyWidgetForm from "@/components/PyWidgetForm";
import StepSlider from "@/components/StepSlider";
import { allPrograms, type Block, type ProgramWithGroup } from "@/lib/programs";

const UPDATED = "02 Dec, 2026";

// **bold** and `code` inside article text
function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={m.index}>{m[1]}</strong>);
    else if (m[2]) parts.push(<code key={m.index}>{m[2]}</code>);
    else parts.push(<em key={m.index}>{m[3]}</em>);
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
        return (
          <div key={i} className="table-wrap">
            <table>
              <thead>
                <tr>
                  {b.table[0].map((h) => (
                    <th key={h}>{h}</th>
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

export default async function Article({ p }: { p: ProgramWithGroup }) {
  const code = readProgram(p.file);
  const html = await highlight(code);
  const output = outputParts(p.slug);
  const intro = p.intro ?? p.group.intro;
  const figure = p.figure ?? p.group.figure;
  const toc = [p.approachTitle, ...p.approach.map((s) => s.h).filter((h) => h !== "Approach")];
  const index = allPrograms.findIndex((x) => x.slug === p.slug);
  const related = [
    ...allPrograms.filter((x) => x.group.id === p.group.id && x.slug !== p.slug),
    ...allPrograms.filter((x) => x.group.id !== p.group.id),
  ].slice(0, 6);
  const prev = allPrograms[index - 1];
  const next = allPrograms[index + 1];

  return (
    <div className="article-page">
      <article className="article">
        <div className="article-title">
          <h1>{p.title}</h1>
        </div>
        <div className="article-meta">
          <span>Last Updated : {UPDATED}</span>
        </div>

        <div className="article-content">
          <Blocks blocks={intro} />
          {figure && <Figure spec={figure} />}

          <div className="toc">
            <p className="toc-title">Table of Content</p>
            <ul>
              {toc.map((t) => (
                <li key={t}>
                  <a href={`#${anchor(t)}`}>{t}</a>
                </li>
              ))}
              <li>
                <a href="#output">Output</a>
              </li>
            </ul>
          </div>

          <h2 id={anchor(p.approachTitle)}>{p.approachTitle}</h2>
          {p.approach.map((s) => (
            <section key={s.h}>
              {s.h !== "Approach" && <h3 id={anchor(s.h)}>{s.h}</h3>}
              <Blocks blocks={s.blocks} />
            </section>
          ))}

          <div className="code-block">
            <div className="code-tabs" role="tablist">
              <span className="code-tab" role="tab" aria-selected="true">
                Python
              </span>
            </div>
            <div className="code-panel">
              <div className="code-tools">
                <CopyButton text={code} label="Copy code" />
              </div>
              <div className="code-html" dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          </div>

          <h3 id="input">Input</h3>
          <div className="output-block">
            <div className="code-tools">
              <CopyButton text={p.input} label="Copy input" />
            </div>
            <pre>{p.input}</pre>
          </div>
          {p.inputNote && (
            <p className="small-note">
              <Rich text={p.inputNote} />
            </p>
          )}

          <h3 id="output">Output</h3>
          <div className="output-block output-stream">
            <OutputParts parts={output} input={p.input} code={code} />
          </div>

          <p>
            <strong>Time Complexity:</strong> {p.time}
            <br />
            <strong>Auxiliary Space:</strong> {p.space}
          </p>

          {p.ref && (
            <p className="further">
              Further reading:{" "}
              <a href={`https://www.geeksforgeeks.org/${p.ref}/`} target="_blank" rel="noreferrer">
                GeeksforGeeks article
              </a>
            </p>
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

function OutputParts({ parts, input, code }: { parts: OutputPart[]; input: string; code: string }) {
  const w = parts.findIndex((part) => "widgets" in part);
  if (w >= 0) {
    // The program shows an input form (ipywidgets): everything printed after it belongs to its output area.
    return (
      <>
        <OutputParts parts={parts.slice(0, w)} input={input} code={code} />
        <PyWidgetForm source={code} fields={widgetFields(input)} button={code.match(/description="(Run[^"]*)"/)?.[1] ?? "Run"}>
          <OutputParts parts={parts.slice(w + 1)} input={input} code={code} />
        </PyWidgetForm>
      </>
    );
  }
  return (
    <>
      {parts.map((part, i) =>
        "src" in part ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export, plain figure from the program run
          <img key={i} src={part.src} width={part.width} height={part.height} alt={`Figure ${i + 1} drawn by the program`} loading="lazy" />
        ) : "slider" in part ? (
          <StepSlider key={i} {...part.slider} />
        ) : "text" in part ? (
          <pre key={i}>{part.text}</pre>
        ) : null,
      )}
    </>
  );
}

// Sample input written as "Facts:\n...\n\nRules:\n..." sections, one per text box (facts_box, rules_box, ...).
function widgetFields(input: string) {
  const fields: { name: string; label: string; value: string; multiline: boolean }[] = [];
  for (const line of input.split("\n")) {
    const head = line.match(/^(\w+):$/);
    if (head) fields.push({ name: `${head[1].toLowerCase()}_box`, label: `${head[1]}:`, value: "", multiline: true });
    else if (fields.length) fields[fields.length - 1].value += (fields[fields.length - 1].value ? "\n" : "") + line;
  }
  for (const f of fields) f.value = f.value.replace(/\n+$/, "");
  const last = fields[fields.length - 1];
  if (last && !last.value.includes("\n")) last.multiline = false;
  return fields;
}
