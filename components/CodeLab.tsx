"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { highlightPython } from "@/lib/highlightPython";
import { LAPTOP_CONFIGURED, LAPTOP_URL } from "@/lib/laptop";

type Props = { topic: string; context: string; code: string; input: string; output: string };
type Result = { program: string; input: string | null; warning: string | null; provider: string; model: string; seconds: number };

const PASS_KEY = "algonotes-laptop-passphrase";
const MAX_REQUEST = 2000;
const TIMEOUT_MS = 5 * 60 * 1000;

// A request is a line that starts with "//" (spaces before it are fine). "//" later in a line,
// like "8 // 2" or a URL, stays part of the input.
const PROMPT = /^[ \t]*\/\/(?!\/)(.*)$/;

export function splitInput(text: string) {
  const requests: string[] = [];
  const kept: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\r$/, "");
    const m = line.match(PROMPT);
    if (m && m[1].trim()) requests.push(m[1].trim());
    else if (!m) kept.push(line);
  }
  return { request: requests.join("\n"), input: kept.join("\n").replace(/\n+$/, "") + "\n" };
}

function readPass() {
  try {
    return localStorage.getItem(PASS_KEY) ?? "";
  } catch {
    return ""; // storage blocked (private mode, strict settings)
  }
}

function writePass(value: string | null) {
  try {
    if (value) localStorage.setItem(PASS_KEY, value);
    else localStorage.removeItem(PASS_KEY);
  } catch {
    // ignore: the passphrase is just asked again next time
  }
}

async function errorText(res: Response) {
  try {
    const body = await res.json();
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) return "The request was too long or malformed. Shorten it and try again.";
  } catch {
    // not JSON
  }
  if (res.status === 404) return "The laptop answered, but it isn't running the program server. Check the address.";
  return `The laptop answered with error ${res.status}. Try again.`;
}

function isResult(x: unknown): x is Result {
  const r = x as Result;
  return !!r && typeof r.program === "string" && r.program.trim().length > 0;
}

export default function CodeLab({ topic, context, code: originalCode, input: originalInput, output }: Props) {
  const [code, setCode] = useState(originalCode);
  const [input, setInput] = useState(originalInput);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [askPass, setAskPass] = useState(false);
  const [pass, setPass] = useState("");
  const abort = useRef<AbortController | null>(null);
  const passRef = useRef<HTMLInputElement>(null);

  const { request } = splitInput(input);
  const changed = code !== originalCode;
  const canRestore = changed || (result !== null && input !== originalInput);
  const highlighted = useMemo(() => highlightPython(code), [code]);
  const rows = Math.min(14, Math.max(3, input.split("\n").length + (input.endsWith("\n") ? 0 : 1)));

  useEffect(
    () => () => {
      const active = abort.current;
      abort.current = null; // leaving the page cancels a running request
      active?.abort();
    },
    [],
  );

  useEffect(() => {
    if (!busy) return;
    const start = Date.now();
    const t = setInterval(() => setElapsed(Math.round((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(t);
  }, [busy]);

  useEffect(() => {
    if (askPass && !busy) passRef.current?.focus(); // also after a wrong passphrase
  }, [askPass, busy, error]);

  async function rewrite(passphrase = readPass()) {
    if (busy || abort.current) return; // one request at a time, even on a double click
    setError("");
    const { request: req, input: cleanInput } = splitInput(input);
    if (!req) {
      setError("Type // followed by what you want changed, for example: // print every iteration");
      return;
    }
    if (req.length > MAX_REQUEST) {
      setError(`The request is ${req.length} characters long. Keep it under ${MAX_REQUEST}.`);
      return;
    }
    if (!LAPTOP_CONFIGURED) {
      setError("This site's laptop address isn't set yet, so code can't be rewritten right now.");
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setError("You're offline. Connect to the internet and try again.");
      return;
    }

    const controller = new AbortController();
    abort.current = controller;
    const submittedInput = input;
    const current = () => abort.current === controller && !controller.signal.aborted;
    const timer = setTimeout(() => controller.abort("timeout"), TIMEOUT_MS);
    setBusy(true);
    setElapsed(0);
    try {
      const res = await fetch(`${LAPTOP_URL}/generate`, {
        method: "POST",
        // Sent only if one is saved: the laptop asks for it (401) when it needs one.
        headers: {
          "Content-Type": "application/json",
          ...(passphrase ? { "X-Passphrase": `utf8:${encodeURIComponent(passphrase)}` } : {}),
        },
        body: JSON.stringify({ message: req, topic, context, code, input: cleanInput }),
        signal: controller.signal,
      });
      if (!current()) return;
      if (res.status === 401) {
        const hadSaved = !!readPass();
        if (readPass() === passphrase) writePass(null); // another tab may have saved a newer one
        setPass("");
        setAskPass(true);
        setError(hadSaved || passphrase ? "Wrong passphrase. Enter it again." : "");
        return;
      }
      if (!res.ok) {
        const text = await errorText(res);
        if (current()) setError(text);
        return;
      }
      const body: unknown = await res.json().catch(() => null);
      if (!current()) return;
      if (!isResult(body)) {
        setError("The laptop sent back something that isn't a program. Try again.");
        return;
      }
      writePass(passphrase);
      setAskPass(false);
      setCode(body.program);
      setInput((now) => (now === submittedInput ? (body.input ?? cleanInput) : now));
      setResult(body);
    } catch (err) {
      if (abort.current !== controller) {
        // restored or left the page: nothing to report
      } else if (controller.signal.aborted && controller.signal.reason === "reset") {
        // the student restored the original code: nothing to report
      } else if (controller.signal.aborted) {
        setError(controller.signal.reason === "timeout" ? "No answer after 5 minutes, so it was stopped. Try a smaller change." : "Stopped. The code wasn't changed.");
      } else {
        setError("Can't reach the laptop. It may be off or asleep, or its server window may be closed. Try again later.");
      }
      void err;
    } finally {
      clearTimeout(timer);
      if (abort.current === controller) {
        abort.current = null;
        setBusy(false);
      }
    }
  }

  function restore() {
    const active = abort.current;
    abort.current = null;
    active?.abort("reset");
    setBusy(false);
    setCode(originalCode);
    setInput(originalInput);
    setResult(null);
    setError("");
  }

  return (
    <div className="code-lab">
      <div className="code-block">
        <div className="code-tabs">
          <span className="code-tab">Python</span>
        </div>
        <div className="code-panel">
          <div className="code-tools">
            <CopyButton text={code} label="Copy code" />
          </div>
          <div className="code-html" aria-busy={busy}>
            <pre>
              <code>{highlighted}</code>
            </pre>
          </div>
        </div>
      </div>

      {result && canRestore && (
        <p className="lab-note" role="status">
          Application based code.{" "}
          <button type="button" className="lab-link" onClick={restore}>
            Restore original code
          </button>
        </p>
      )}
      {result?.warning && canRestore && <p className="lab-warn">{result.warning}</p>}

      <h3 id="input">Input</h3>
      <div className="output-block">
        <div className="code-tools">
          <CopyButton text={input} label="Copy input" />
        </div>
        <textarea
          className="lab-input"
          value={input}
          rows={rows}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Program input. Type // and a request to rewrite the program."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              void rewrite();
            }
          }}
        />
      </div>

      {askPass && !busy && (
        <form
          className="lab-pass"
          onSubmit={(e) => {
            e.preventDefault();
            if (pass) void rewrite(pass);
          }}
        >
          <label>
            <span>Laptop passphrase</span>
            <input ref={passRef} type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" required />
          </label>
          <button type="submit" className="lab-btn">
            Unlock and rewrite
          </button>
        </form>
      )}

      <div className="lab-actions">
        <button type="button" className="lab-btn" disabled={busy || !request} onClick={() => void rewrite()}>
          {busy ? `Generating… ${elapsed}s` : "Generate output"}
        </button>
        {busy && (
          <button type="button" className="lab-btn lab-btn-quiet" onClick={() => abort.current?.abort("stop")}>
            Stop
          </button>
        )}
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}

      <h3 id="output">Output</h3>
      {changed && <p className="lab-note">This output is from the original program. Run the new code to see its output.</p>}
      <div className="output-block">
        <pre>{output}</pre>
      </div>
    </div>
  );
}
