// Tiny formula renderer: _{sub}, ^{sup}, _x, ^x and \frac{top}{bottom}. Everything else is plain text.

import type { ReactNode } from "react";

function group(s: string, i: number): [string, number] {
  // s[i] is "{": return the text up to the matching "}"
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
}

function arg(s: string, i: number): [string, number] {
  return s[i] === "{" ? group(s, i) : [s[i] ?? "", i + 1];
}

function render(s: string, key = "m"): ReactNode[] {
  const out: ReactNode[] = [];
  let text = "";
  let i = 0;
  const flush = () => {
    if (text) out.push(text);
    text = "";
  };
  while (i < s.length) {
    const c = s[i];
    if (c === "_" || c === "^") {
      flush();
      const [a, next] = arg(s, i + 1);
      const k = `${key}-${i}`;
      const other = c === "_" ? "^" : "_";
      if (s[next] === other) {
        // both on one symbol: stack the superscript over the subscript
        const [b, after] = arg(s, next + 1);
        const [sub, sup] = c === "_" ? [a, b] : [b, a];
        out.push(
          <span key={k} className="subsup">
            <span>{render(sup, `${k}p`)}</span>
            <span>{render(sub, `${k}b`)}</span>
          </span>,
        );
        i = after;
        continue;
      }
      out.push(c === "_" ? <sub key={k}>{render(a, k)}</sub> : <sup key={k}>{render(a, k)}</sup>);
      i = next;
    } else if (s.startsWith("\\frac", i)) {
      flush();
      const [top, j] = group(s, i + 5);
      const [bottom, next] = group(s, j);
      const k = `${key}-${i}`;
      out.push(
        <span key={k} className="frac">
          <span>{render(top, `${k}t`)}</span>
          <span>{render(bottom, `${k}b`)}</span>
        </span>,
      );
      i = next;
    } else {
      text += c;
      i++;
    }
  }
  flush();
  return out;
}

export default function MathText({ tex }: { tex: string }) {
  return <span className="math">{render(tex)}</span>;
}
