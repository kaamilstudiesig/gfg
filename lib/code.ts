import fs from "node:fs";
import path from "node:path";
import { codeToHtml, type ThemeRegistrationRaw } from "shiki";
import outputs from "./outputs.json";

export function readProgram(file: string): string {
  return fs.readFileSync(path.join(process.cwd(), "programs", file), "utf8");
}

export function sampleOutput(slug: string): string {
  return (outputs as Record<string, string>)[slug] ?? "";
}

export type OutputPart = { text: string } | { src: string; width: number; height: number };

// Splits a captured output into text runs and the figures it showed ([[figure:name.png]] lines).
export function outputParts(slug: string): OutputPart[] {
  const parts: OutputPart[] = [];
  let buf: string[] = [];
  const flush = () => {
    const text = buf.join("\n").replace(/^\n+|\n+$/g, "");
    if (text) parts.push({ text });
    buf = [];
  };
  for (const line of sampleOutput(slug).split("\n")) {
    const m = line.match(/^\[\[figure:(.+)\]\]$/);
    if (!m) {
      buf.push(line);
      continue;
    }
    flush();
    const png = fs.readFileSync(path.join(process.cwd(), "public", "outputs", m[1]));
    parts.push({ src: `/outputs/${m[1]}`, width: png.readUInt32BE(16), height: png.readUInt32BE(20) });
  }
  flush();
  return parts;
}

// Light editor theme in the classic CodeMirror colours used by the article code blocks.
const editorTheme: ThemeRegistrationRaw = {
  name: "article-editor",
  type: "light",
  settings: [
    { settings: { foreground: "#000000", background: "#ffffff" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#aa5500" } },
    { scope: ["string", "punctuation.definition.string"], settings: { foreground: "#aa1111" } },
    { scope: ["constant.character.escape", "constant.other.placeholder"], settings: { foreground: "#aa1111" } },
    { scope: ["constant.numeric"], settings: { foreground: "#116644" } },
    { scope: ["constant.language"], settings: { foreground: "#221199" } },
    {
      scope: ["keyword", "storage.type", "storage.modifier", "keyword.operator.logical", "keyword.control", "keyword.operator.word"],
      settings: { foreground: "#770088" },
    },
    { scope: ["entity.name.function", "entity.name.class"], settings: { foreground: "#0000ff" } },
    { scope: ["support.function.builtin", "support.type", "support.function"], settings: { foreground: "#3300aa" } },
    { scope: ["variable.parameter.function.language.special.self", "variable.language.special.self"], settings: { foreground: "#0055aa" } },
    { scope: ["meta.function-call.generic"], settings: { foreground: "#000000" } },
    { scope: ["keyword.operator"], settings: { foreground: "#000000" } },
  ],
  fg: "#000000",
  bg: "#ffffff",
};

export async function highlight(code: string): Promise<string> {
  return codeToHtml(code, { lang: "python", theme: editorTheme });
}
