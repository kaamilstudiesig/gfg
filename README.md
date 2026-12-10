# AlgoNotes: Bio Inspired Systems

The seven lab algorithms of the Bio Inspired Systems course (23CS5BSBIS), explained with diagrams and formulas:
Genetic Algorithm, Particle Swarm Optimization, Ant Colony Optimization, Cuckoo Search, Grey Wolf Optimizer,
Parallel Cellular Algorithms and Gene Expression Algorithms.

- `lib/topics.ts`: the text of every article, in syllabus order.
- `components/Figure.tsx`: the SVG diagrams.
- `components/MathText.tsx`: the small formula renderer used in the articles.
- `programs/*.py` and `*.in`: the Python program and sample input on each page. After changing one, run
  `python3 scripts/build_programs.py` to rerun them all and save code, input and real output to `lib/programs.json`.
- `components/CodeLab.tsx`: the code, editable input and output block. A line starting with `//` in the input is sent
  to the laptop server, with extra context from `lib/aiContext.ts`, and the AI's program replaces the code.
- `lib/laptop.ts`: the laptop address the site uses (or set `NEXT_PUBLIC_LAPTOP_URL`).
- `laptop/`: the laptop server and its Windows setup guide, [laptop/README.md](laptop/README.md).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.
