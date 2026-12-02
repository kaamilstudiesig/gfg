"""Run every program with its sample input and save the printed output to lib/outputs.json.

Usage (needs matplotlib and ipywidgets installed):  python scripts/capture_output.py
Inputs are echoed after each prompt, the way they appear in a Colab cell.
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
import matplotlib; matplotlib.use("Agg")
src = "\n".join(l for l in open(path, encoding="utf8").read().split("\n") if not l.lstrip().startswith(("%", "!")))
exec(compile(src, path, "exec"), {"__name__": "__main__"})
'''
MAX_LINES = 60

src = (ROOT / "lib" / "programs.ts").read_text(encoding="utf8")
progs = re.findall(r'slug: "([^"]+)",\s*file: "([^"]+)"[\s\S]*?input:\s*("(?:[^"\\]|\\.)*")', src)
out = {}
for slug, file, raw in progs:
    r = subprocess.run([sys.executable, "-c", RUNNER, str(ROOT / "programs" / file), json.loads(raw)],
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        sys.exit(f"{slug} failed:\n{r.stderr}")
    text = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", r.stdout)
    lines = []
    for line in text.rstrip().split("\n"):
        if re.match(r"^(interactive|Textarea|Text|Button|Output)\(", line):
            lines.append("[ interactive widget appears here in Colab ]")
        elif line.strip() or (lines and lines[-1].strip()):
            lines.append(line.rstrip())
    if len(lines) > MAX_LINES:
        extra = len(lines) - MAX_LINES
        lines = lines[:MAX_LINES] + [f"... ({extra} more lines)"]
    out[slug] = "\n".join(lines).strip("\n")
    print(f"{slug}: {len(lines)} lines")

(ROOT / "lib" / "outputs.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
