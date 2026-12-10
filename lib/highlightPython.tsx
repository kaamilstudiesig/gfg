import { Fragment, type ReactNode } from "react";

// A small Python highlighter that runs anywhere (server or browser), so a program written by the
// AI gets the same colours as the ones built into the page.
const KEYWORDS = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" "),
);
const BUILTINS = new Set(
  "abs all any bool dict enumerate filter float format input int isinstance len list map max min next open print range reversed round set sorted str sum tuple type zip".split(" "),
);

const TOKEN =
  /(#[^\n]*)|((?:[rbfuRBFU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b(?:0[xXoObB][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[jJ]?)\b)|([A-Za-z_]\w*)/g;

type Tok = { text: string; cls?: string };

function tokenize(code: string): Tok[] {
  const out: Tok[] = [];
  let last = 0;
  let prevWord = "";
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) out.push({ text: code.slice(last, m.index) });
    const [text, comment, str, num, word] = m;
    let cls: string | undefined;
    if (comment) cls = "py-c";
    else if (str) cls = "py-s";
    else if (num) cls = "py-n";
    else if (word) {
      if (prevWord === "def" || prevWord === "class") cls = "py-f";
      else if (KEYWORDS.has(word)) cls = word === "True" || word === "False" || word === "None" ? "py-n" : "py-k";
      else if (BUILTINS.has(word)) cls = "py-b";
      else if (word === "self") cls = "py-self";
      prevWord = word;
    }
    out.push({ text, cls });
    last = m.index + text.length;
  }
  if (last < code.length) out.push({ text: code.slice(last) });
  return out;
}

export function highlightPython(code: string): ReactNode {
  const lines: ReactNode[][] = [[]];
  let key = 0;
  for (const tok of tokenize(code.replace(/\n$/, ""))) {
    const parts = tok.text.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push(tok.cls ? <span key={key++} className={tok.cls}>{part}</span> : part);
    });
  }
  return lines.map((parts, i) => (
    <Fragment key={i}>
      <span className="line">{parts.length ? parts : " "}</span>
      {i < lines.length - 1 ? "\n" : null}
    </Fragment>
  ));
}
