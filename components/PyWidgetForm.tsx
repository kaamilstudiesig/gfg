"use client";

import { useRef, useState, type ReactNode } from "react";

// Runs the article's own Python program in the browser (Pyodide), the way the notebook's
// ipywidgets form does in Colab: fill the boxes, press the button, get the printed text and figure.

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

type Field = { name: string; label: string; value: string; multiline: boolean };
type Part = { text: string } | { png: string };
type Pyodide = {
  loadPackage: (pkgs: string[]) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { set: (k: string, v: unknown) => void };
  setStdout: (o: { batched: (s: string) => void }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (o: { indexURL: string }) => Promise<Pyodide>;
  }
}

let pyodidePromise: Promise<Pyodide> | null = null;

function loadPy(): Promise<Pyodide> {
  if (!pyodidePromise) {
    pyodidePromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${PYODIDE}pyodide.js`;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load Python (check your internet connection)."));
      document.head.appendChild(s);
    })
      .then(() => window.loadPyodide!({ indexURL: PYODIDE }))
      .then(async (py) => {
        await py.loadPackage(["matplotlib"]);
        return py;
      });
    pyodidePromise.catch(() => {
      pyodidePromise = null;
    });
  }
  return pyodidePromise;
}

// Stand-ins for ipywidgets / IPython.display so the notebook code runs unchanged, then the
// button's handler is called with the values typed on the page.
const HARNESS = `
import sys, types, io, base64
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

class _Widget:
    def __init__(self, *a, **k):
        self.value = k.get("value", "")
        self.description = k.get("description", "")
        self._click = None
    def on_click(self, f): self._click = f
    def clear_output(self, *a, **k): pass
    def __enter__(self): return self
    def __exit__(self, *a): return False

_w = types.ModuleType("ipywidgets")
for _n in ("Textarea", "Text", "Button", "Output", "Layout", "IntSlider", "Widget"):
    setattr(_w, _n, _Widget)
_disp = types.ModuleType("IPython.display")
_disp.display = lambda *a, **k: None
_ip = types.ModuleType("IPython")
_ip.display = _disp
_ip.get_ipython = lambda: None
_ip.version_info = (8, 0, 0)
sys.modules.update({"ipywidgets": _w, "IPython": _ip, "IPython.display": _disp})

def _show(*a, **k):
    for num in plt.get_fignums():
        buf = io.BytesIO()
        plt.figure(num).savefig(buf, format="png", dpi=100, bbox_inches="tight", facecolor="white")
        print("[[png:" + base64.b64encode(buf.getvalue()).decode() + "]]")
    plt.close("all")
plt.show = _show

_src = "\\n".join(l for l in SOURCE.split("\\n") if not l.lstrip().startswith(("%", "!")))
_g = {"__name__": "__main__"}
exec(compile(_src, "program.py", "exec"), _g)
for _k, _v in VALUES.to_py().items():
    _g[_k].value = _v
_btn = next(v for v in _g.values() if isinstance(v, _Widget) and v._click)
_btn._click(_btn)
_show()
`;

export default function PyWidgetForm({
  source,
  fields,
  button,
  children,
}: {
  source: string;
  fields: Field[];
  button: string;
  children: ReactNode;
}) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, f.value])));
  const [state, setState] = useState<"idle" | "loading" | "running">("idle");
  const [result, setResult] = useState<Part[] | null>(null);
  const [error, setError] = useState("");
  const busy = useRef(false);

  async function run() {
    if (busy.current) return;
    busy.current = true;
    setError("");
    try {
      setState("loading");
      const py = await loadPy();
      setState("running");
      let out = "";
      py.setStdout({ batched: (s) => (out += s + "\n") });
      py.globals.set("SOURCE", source);
      py.globals.set("VALUES", values);
      await py.runPythonAsync(HARNESS);
      const parts: Part[] = [];
      let buf: string[] = [];
      const flush = () => {
        const t = buf.join("\n").replace(/^\n+|\n+$/g, "");
        if (t) parts.push({ text: t });
        buf = [];
      };
      for (const line of out.split("\n")) {
        const m = line.match(/^\[\[png:(.+)\]\]$/);
        if (m) {
          flush();
          parts.push({ png: m[1] });
        } else buf.push(line);
      }
      flush();
      setResult(parts);
    } catch (e) {
      setError(e instanceof Error ? e.message.split("\n").filter(Boolean).slice(-1)[0] : String(e));
    } finally {
      busy.current = false;
      setState("idle");
    }
  }

  return (
    <div className="ipy-form">
      {fields.map((f) => (
        <label key={f.name} className={`ipy-field${f.multiline ? " multi" : ""}`}>
          <span className="ipy-desc">{f.label}</span>
          {f.multiline ? (
            <textarea
              value={values[f.name]}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              spellCheck={false}
              rows={f.name === "rules_box" ? 8 : 6}
            />
          ) : (
            <input value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} spellCheck={false} />
          )}
        </label>
      ))}
      <button type="button" className="ipy-button" onClick={run} disabled={state !== "idle"}>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
        </svg>
        {state === "loading" ? "Loading Python…" : state === "running" ? "Running…" : button}
      </button>
      <div className="ipy-output" aria-live="polite">
        {error ? (
          <pre className="ipy-error">{error}</pre>
        ) : result ? (
          result.map((p, i) =>
            "png" in p ? (
              // eslint-disable-next-line @next/next/no-img-element -- figure generated in the browser
              <img key={i} src={`data:image/png;base64,${p.png}`} alt="Figure drawn by the program" />
            ) : (
              <pre key={i}>{p.text}</pre>
            ),
          )
        ) : (
          children
        )}
      </div>
    </div>
  );
}
