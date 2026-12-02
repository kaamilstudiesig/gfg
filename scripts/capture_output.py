"""Run every program with its sample input and save the printed output to lib/outputs.json.

Usage (needs matplotlib and ipywidgets installed):  python scripts/capture_output.py
Inputs are echoed after each prompt, the way they appear in a Colab cell.
Figures shown with plt.show() are saved to public/outputs/ and marked in the text as [[figure:name.png]].
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUNNER = r'''
import sys, builtins
path, inp = sys.argv[1], sys.argv[2]
lines = iter(inp.split("\n"))
def fake_input(prompt=""):
    v = next(lines)
    print(f"{prompt}{v}")
    return v
builtins.input = fake_input
import time; time.sleep = lambda *a, **k: None
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
fig_dir, slug, figs = sys.argv[3], sys.argv[4], [0]
def show(*a, **k):
    # Save every figure the program shows, in order, like Colab's inline output.
    for num in plt.get_fignums():
        figs[0] += 1
        name = f"{slug}-{figs[0]}.png"
        plt.figure(num).savefig(f"{fig_dir}/{name}", dpi=100, bbox_inches="tight", facecolor="white")
        print(f"[[figure:{name}]]", flush=True)
    plt.close("all")
plt.show = show
src = "\n".join(l for l in open(path, encoding="utf8").read().split("\n") if not l.lstrip().startswith(("%", "!")))
g = {"__name__": "__main__"}
exec(compile(src, path, "exec"), g)
if "facts_box" in g and "run_forward" in g:
    # Widget-based program: fill the text boxes from the sample input and press the button.
    sec, parts = None, {}
    for line in inp.split("\n"):
        if line.rstrip(":") in ("Facts", "Rules", "Goal") and line.endswith(":"):
            sec = line[:-1]; parts[sec] = []
        elif sec:
            parts[sec].append(line)
    g["facts_box"].value = "\n".join(parts.get("Facts", []))
    g["rules_box"].value = "\n".join(parts.get("Rules", []))
    g["goal_box"].value = "\n".join(parts.get("Goal", [])).strip()
    g["run_forward"](None)
show()
'''
MAX_LINES = 60

src = (ROOT / "lib" / "programs.ts").read_text(encoding="utf8")
progs = re.findall(r'slug: "([^"]+)",\s*file: "([^"]+)"[\s\S]*?input:\s*("(?:[^"\\]|\\.)*")', src)
fig_dir = ROOT / "public" / "outputs"
fig_dir.mkdir(parents=True, exist_ok=True)
for old in fig_dir.glob("*.png"):
    old.unlink()
out = {}
for slug, file, raw in progs:
    r = subprocess.run([sys.executable, "-c", RUNNER, str(ROOT / "programs" / file), json.loads(raw), str(fig_dir), slug],
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        sys.exit(f"{slug} failed:\n{r.stderr}")
    text = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", r.stdout)
    lines = []
    for line in text.rstrip().split("\n"):
        if re.match(r"^(interactive|Textarea|Text|Button|Output)\(", line):
            lines.append("[ interactive widget appears here in Colab ]")
        elif line.startswith("[[figure:"):
            lines.append(line.strip())
        elif line.strip() or (lines and lines[-1].strip()):
            lines.append(line.rstrip())
    # An ipywidgets slider sits above the figure it draws, so put the widget line first.
    for i in range(len(lines) - 1):
        if lines[i].startswith("[[figure:") and lines[i + 1].startswith("[ interactive widget"):
            lines[i], lines[i + 1] = lines[i + 1], lines[i]
    text_lines = [l for l in lines if not l.startswith("[[figure:")]
    if len(text_lines) > MAX_LINES:
        # Keep the first MAX_LINES text lines, but never drop a figure.
        kept, n = [], 0
        for l in lines:
            if l.startswith("[[figure:"):
                kept.append(l)
            elif n < MAX_LINES:
                kept.append(l); n += 1
        lines = kept + [f"... ({len(text_lines) - MAX_LINES} more lines)"]
    out[slug] = "\n".join(lines).strip("\n")
    print(f"{slug}: {len(lines)} lines")

(ROOT / "lib" / "outputs.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
