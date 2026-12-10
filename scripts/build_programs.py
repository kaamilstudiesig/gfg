"""Runs every program in programs/ with its sample input and saves code, input and output
to lib/programs.json for the website. Run it after changing a program:

    python3 scripts/build_programs.py
"""
import json
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = {}
for py in sorted((root / "programs").glob("*.py")):
    slug = py.stem
    sample = (root / "programs" / f"{slug}.in").read_text()
    run = subprocess.run([sys.executable, "-I", str(py)], input=sample, capture_output=True, text=True, timeout=120)
    if run.returncode != 0:
        sys.exit(f"{slug} failed:\n{run.stderr}")
    out[slug] = {"code": py.read_text(), "input": sample, "output": run.stdout.rstrip() + "\n"}
    print(f"{slug}: {len(run.stdout.splitlines())} output lines")
# write a temporary file, then swap it in, so the site never sees a half-written file
target = root / "lib" / "programs.json"
temp = target.with_suffix(".json.tmp")
temp.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
temp.replace(target)
