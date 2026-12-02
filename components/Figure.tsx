// Article illustrations, drawn as SVG in the style of the site's diagram cards.

import type { ReactNode } from "react";

export type FigureSpec =
  | { kind: "puzzle"; title: string; boards: number[][]; labels: string[] }
  | { kind: "ttt"; title: string; board: string[]; win?: number[]; best?: number }
  | { kind: "tree"; title: string; order: string[]; goal: string; limit?: number; levels?: boolean }
  | { kind: "weighted"; title: string; path: string[] }
  | { kind: "vacuum"; title: string; grid: number[][]; start: [number, number] }
  | { kind: "queens"; title: string; queens: number[] }
  | { kind: "truth"; title: string }
  | { kind: "resolution"; title: string }
  | { kind: "unify"; title: string }
  | { kind: "cnf"; title: string }
  | { kind: "forward"; title: string }
  | { kind: "backward"; title: string }
  | { kind: "game"; title: string; pruned?: number[] };

const GREEN = "#2f8d46";
const INK = "#273239";
const RED = "#e53935";
const LINE = "#9aa3a8";
const FONT = "'Source Sans 3', 'Nunito', sans-serif";

function Frame({ w, h, title, children }: { w: number; h: number; title: string; children: ReactNode }) {
  return (
    <figure className="gfg-figure">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} fontFamily={FONT}>
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill={INK} />
          </marker>
          <marker id="arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill={RED} />
          </marker>
          <marker id="arr-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill={GREEN} />
          </marker>
        </defs>
        <rect width={w} height={h} fill="#f6f6f6" />
        <text x={w / 2} y={58} textAnchor="middle" fontSize={Math.min(38, ((w - 230) / title.length) * 1.85)} fontWeight={700} fill="#1b1b1b">
          {title}
        </text>
        <image href="/logo.png" x={w - 92} y={22} width={64} height={35} />
        {children}
      </svg>
    </figure>
  );
}

/* ---------- 8 puzzle ---------- */

function Puzzle({ title, boards, labels }: { title: string; boards: number[][]; labels: string[] }) {
  const cell = 46;
  const size = cell * 3;
  const gap = 46;
  const pad = 44;
  const w = Math.max(pad * 2 + boards.length * size + (boards.length - 1) * gap, 560);
  const left = (w - (boards.length * size + (boards.length - 1) * gap)) / 2;
  const top = 130;
  return (
    <Frame w={w} h={top + size + 40} title={title}>
      {boards.map((b, i) => {
        const x0 = left + i * (size + gap);
        const next = boards[i + 1];
        const blank = b.indexOf(0);
        const mover = next ? next.indexOf(0) : -1; // tile that slides into the blank
        const c = (k: number) => [x0 + (k % 3) * cell + cell / 2, top + Math.floor(k / 3) * cell + cell / 2];
        return (
          <g key={i}>
            <text x={x0 + size / 2} y={top - 16} textAnchor="middle" fontSize={17} fontWeight={600} fill={INK}>
              {labels[i]}
            </text>
            <rect x={x0} y={top} width={size} height={size} fill="#fff" stroke={INK} strokeWidth={2} />
            {b.map((v, k) => {
              const [cx, cy] = c(k);
              return (
                <g key={k}>
                  <rect x={cx - cell / 2} y={cy - cell / 2} width={cell} height={cell} fill="none" stroke={INK} strokeWidth={1.2} />
                  <text x={cx} y={cy + 7} textAnchor="middle" fontSize={20} fill={INK}>
                    {v}
                  </text>
                </g>
              );
            })}
            {mover >= 0 &&
              (() => {
                const [x1, y1] = c(mover);
                const [x2, y2] = c(blank);
                const dx = Math.sign(x2 - x1) * 12;
                const dy = Math.sign(y2 - y1) * 12;
                return (
                  <line x1={x1 + dx} y1={y1 + dy} x2={x2 - dx} y2={y2 - dy} stroke={RED} strokeWidth={2.2} markerEnd="url(#arr-red)" />
                );
              })()}
            {next && (
              <line x1={x0 + size + 8} y1={top + size / 2} x2={x0 + size + gap - 8} y2={top + size / 2} stroke={LINE} strokeWidth={2} markerEnd="url(#arr)" />
            )}
          </g>
        );
      })}
    </Frame>
  );
}

/* ---------- tic-tac-toe ---------- */

function TicTacToe({ title, board, win, best }: { title: string; board: string[]; win?: number[]; best?: number }) {
  const cell = 90;
  const x0 = 165;
  const y0 = 100;
  const c = (k: number) => [x0 + (k % 3) * cell + cell / 2, y0 + Math.floor(k / 3) * cell + cell / 2];
  return (
    <Frame w={600} h={y0 + cell * 3 + 40} title={title}>
      {best !== undefined && (
        <g>
          <rect x={x0 + (best % 3) * cell + 6} y={y0 + Math.floor(best / 3) * cell + 6} width={cell - 12} height={cell - 12} rx={8} fill="#e3f3ea" stroke={GREEN} strokeWidth={3} strokeDasharray="7 5" />
          <text x={c(best)[0]} y={c(best)[1] + 7} textAnchor="middle" fontSize={20} fontWeight={700} fill={GREEN}>best</text>
        </g>
      )}
      {[1, 2].map((i) => (
        <g key={i} stroke={INK} strokeWidth={4} strokeLinecap="round">
          <line x1={x0 + i * cell} y1={y0 + 8} x2={x0 + i * cell} y2={y0 + cell * 3 - 8} />
          <line x1={x0 + 8} y1={y0 + i * cell} x2={x0 + cell * 3 - 8} y2={y0 + i * cell} />
        </g>
      ))}
      {board.map((v, k) => {
        const [cx, cy] = c(k);
        if (v === "O") return <circle key={k} cx={cx} cy={cy} r={26} fill="none" stroke={GREEN} strokeWidth={7} />;
        if (v === "X")
          return (
            <g key={k} stroke={INK} strokeWidth={7} strokeLinecap="round">
              <line x1={cx - 24} y1={cy - 24} x2={cx + 24} y2={cy + 24} />
              <line x1={cx + 24} y1={cy - 24} x2={cx - 24} y2={cy + 24} />
            </g>
          );
        return null;
      })}
      {win && win.length > 1 && (
        <line x1={c(win[0])[0] - 34} y1={c(win[0])[1]} x2={c(win[win.length - 1])[0] + 34} y2={c(win[win.length - 1])[1]} stroke={RED} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      )}
    </Frame>
  );
}

/* ---------- graph tree (A..G) ---------- */

const TREE_POS: Record<string, [number, number]> = {
  A: [380, 130],
  B: [230, 225],
  C: [530, 225],
  D: [160, 320],
  E: [300, 320],
  F: [460, 320],
  G: [600, 320],
};
const TREE_EDGES = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "F"],
  ["C", "G"],
];

function Tree({ title, order, goal, limit, levels }: { title: string; order: string[]; goal: string; limit?: number; levels?: boolean }) {
  return (
    <Frame w={760} h={380} title={title}>
      {levels &&
        [0, 1, 2].map((d) => (
          <g key={d}>
            <text x={40} y={135 + d * 95} fontSize={15} fill={LINE} fontWeight={600}>
              Depth {d}
            </text>
            {d > 0 && <line x1={40} y1={83 + d * 95} x2={720} y2={83 + d * 95} stroke={LINE} strokeDasharray="5 6" />}
          </g>
        ))}
      {limit !== undefined && (
        <g>
          <line x1={60} y1={358} x2={700} y2={358} stroke={RED} strokeWidth={2} strokeDasharray="8 6" />
          <text x={60} y={350} fontSize={15} fill={RED} fontWeight={600}>
            depth limit = {limit}
          </text>
        </g>
      )}
      {TREE_EDGES.map(([u, v]) => (
        <line key={u + v} x1={TREE_POS[u][0]} y1={TREE_POS[u][1]} x2={TREE_POS[v][0]} y2={TREE_POS[v][1]} stroke={INK} strokeWidth={2} />
      ))}
      {Object.entries(TREE_POS).map(([n, [x, y]]) => {
        const idx = order.indexOf(n);
        return (
          <g key={n}>
            <circle cx={x} cy={y} r={24} fill={n === goal ? "#f9a825" : GREEN} stroke="#fff" strokeWidth={3} />
            <text x={x} y={y + 7} textAnchor="middle" fontSize={20} fontWeight={700} fill="#fff">
              {n}
            </text>
            {idx >= 0 && (
              <g>
                <circle cx={x + 24} cy={y - 22} r={11} fill="#fff" stroke={RED} strokeWidth={1.6} />
                <text x={x + 24} y={y - 17} textAnchor="middle" fontSize={13} fontWeight={700} fill={RED}>
                  {idx + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </Frame>
  );
}

/* ---------- weighted graph ---------- */

const W_POS: Record<string, [number, number]> = { S: [110, 240], A: [290, 140], B: [290, 340], C: [500, 340], D: [650, 170] };
const W_H: Record<string, number> = { S: 7, A: 6, B: 2, C: 1, D: 0 };
const W_EDGES: [string, string, number][] = [
  ["S", "A", 1],
  ["S", "B", 4],
  ["A", "B", 2],
  ["A", "C", 5],
  ["A", "D", 12],
  ["B", "C", 2],
  ["C", "D", 3],
];

function Weighted({ title, path }: { title: string; path: string[] }) {
  const onPath = (u: string, v: string) => path.some((p, i) => i > 0 && ((path[i - 1] === u && p === v) || (path[i - 1] === v && p === u)));
  return (
    <Frame w={760} h={410} title={title}>
      {W_EDGES.map(([u, v, c]) => {
        const [x1, y1] = W_POS[u];
        const [x2, y2] = W_POS[v];
        const hot = onPath(u, v);
        return (
          <g key={u + v}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? GREEN : LINE} strokeWidth={hot ? 5 : 2} />
            <rect x={(x1 + x2) / 2 - 14} y={(y1 + y2) / 2 - 13} width={28} height={24} rx={4} fill="#fff" stroke={hot ? GREEN : LINE} />
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
              {c}
            </text>
          </g>
        );
      })}
      {Object.entries(W_POS).map(([n, [x, y]]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={26} fill={path.includes(n) ? GREEN : "#fff"} stroke={GREEN} strokeWidth={3} />
          <text x={x} y={y + 7} textAnchor="middle" fontSize={21} fontWeight={700} fill={path.includes(n) ? "#fff" : INK}>
            {n}
          </text>
          <text x={x} y={y < 200 ? y - 36 : y + 48} textAnchor="middle" fontSize={15} fill={RED} fontWeight={600}>
            h = {W_H[n]}
          </text>
        </g>
      ))}
      <text x={40} y={395} fontSize={15} fill={INK}>
        Path: {path.join(" → ")}
      </text>
    </Frame>
  );
}

/* ---------- vacuum world ---------- */

function Vacuum({ title, grid, start }: { title: string; grid: number[][]; start: [number, number] }) {
  const cw = 170;
  const ch = 110;
  const rows = grid.length;
  const cols = grid[0].length;
  const x0 = (640 - cols * cw) / 2;
  const y0 = 100;
  const center = (r: number, c: number) => [x0 + c * cw + cw / 2, y0 + r * ch + ch / 2];
  const sweep: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) sweep.push([r, r % 2 === 0 ? k : cols - 1 - k]);
  return (
    <Frame w={640} h={y0 + rows * ch + 50} title={title}>
      {grid.map((row, r) =>
        row.map((v, c) => {
          const x = x0 + c * cw;
          const y = y0 + r * ch;
          return (
            <g key={`${r}${c}`}>
              <rect x={x} y={y} width={cw} height={ch} fill="#fff" stroke={INK} strokeWidth={2} />
              <text x={x + 10} y={y + 22} fontSize={14} fill={LINE} fontWeight={600}>
                ({r}, {c})
              </text>
              <text x={x + cw - 10} y={y + 22} textAnchor="end" fontSize={14} fontWeight={700} fill={v ? "#8d6e63" : GREEN}>
                {v ? "Dirty" : "Clean"}
              </text>
              {v === 1 &&
                [
                  [30, 80],
                  [48, 90],
                  [40, 70],
                  [130, 84],
                  [145, 74],
                ].map(([dx, dy], i) => <circle key={i} cx={x + dx} cy={y + dy} r={4 + (i % 2)} fill="#8d6e63" />)}
            </g>
          );
        }),
      )}
      <polyline
        points={sweep.map(([r, c]) => center(r, c).join(",")).join(" ")}
        fill="none"
        stroke={GREEN}
        strokeWidth={2.5}
        strokeDasharray="7 6"
        markerEnd="url(#arr-green)"
      />
      {(() => {
        const [cx, cy] = center(start[0], start[1]);
        return (
          <g>
            <circle cx={cx} cy={cy} r={26} fill={INK} />
            <circle cx={cx} cy={cy} r={17} fill="none" stroke="#fff" strokeWidth={2} />
            <circle cx={cx} cy={cy - 9} r={4} fill={GREEN} />
          </g>
        );
      })()}
    </Frame>
  );
}

/* ---------- N queens ---------- */

function Queens({ title, queens }: { title: string; queens: number[] }) {
  const n = queens.length;
  const cell = 64;
  const x0 = (560 - n * cell) / 2;
  const y0 = 95;
  return (
    <Frame w={560} h={y0 + n * cell + 40} title={title}>
      {Array.from({ length: n * n }, (_, k) => {
        const r = Math.floor(k / n);
        const c = k % n;
        return <rect key={k} x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell} fill={(r + c) % 2 ? "#769656" : "#eeeed2"} />;
      })}
      <rect x={x0} y={y0} width={n * cell} height={n * cell} fill="none" stroke={INK} strokeWidth={2} />
      {queens.map((r, c) => (
        <text key={c} x={x0 + c * cell + cell / 2} y={y0 + r * cell + cell / 2 + 16} textAnchor="middle" fontSize={44} fill="#1b1b1b" stroke="#fff" strokeWidth={1.2}>
          ♛
        </text>
      ))}
    </Frame>
  );
}

/* ---------- truth table ---------- */

function Truth({ title }: { title: string }) {
  const head = ["P", "Q", "R", "P ⇒ Q", "Q ⇒ R", "KB", "α = R"];
  const rows: boolean[][] = [];
  for (const P of [true, false])
    for (const Q of [true, false])
      for (const R of [true, false]) {
        const pq = !P || Q;
        const qr = !Q || R;
        rows.push([P, Q, R, pq, qr, pq && qr && P, R]);
      }
  const cw = 90;
  const rh = 32;
  const x0 = (760 - cw * head.length) / 2;
  const y0 = 95;
  return (
    <Frame w={760} h={y0 + rh * 9 + 30} title={title}>
      {head.map((h, i) => (
        <g key={h}>
          <rect x={x0 + i * cw} y={y0} width={cw} height={rh} fill={GREEN} stroke="#fff" />
          <text x={x0 + i * cw + cw / 2} y={y0 + 21} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff">
            {h}
          </text>
        </g>
      ))}
      {rows.map((row, r) => {
        const hot = row[5];
        return row.map((v, i) => (
          <g key={`${r}-${i}`}>
            <rect x={x0 + i * cw} y={y0 + (r + 1) * rh} width={cw} height={rh} fill={hot ? "#e8f5e9" : "#fff"} stroke="#d7dbde" />
            <text
              x={x0 + i * cw + cw / 2}
              y={y0 + (r + 1) * rh + 21}
              textAnchor="middle"
              fontSize={15}
              fontWeight={hot ? 700 : 400}
              fill={v ? GREEN : RED}
            >
              {v ? "T" : "F"}
            </text>
          </g>
        ));
      })}
    </Frame>
  );
}

/* ---------- box helpers ---------- */

function Box({ x, y, w, h = 40, text, fill = "#fff", stroke = GREEN, color = INK, size = 16, bold = false }: { x: number; y: number; w: number; h?: number; text: string; fill?: string; stroke?: string; color?: string; size?: number; bold?: boolean }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={2} />
      <text x={x} y={y + size / 3} textAnchor="middle" fontSize={size} fill={color} fontWeight={bold ? 700 : 500}>
        {text}
      </text>
    </g>
  );
}

function Edge({ x1, y1, x2, y2, arrow = true, color = INK }: { x1: number; y1: number; x2: number; y2: number; arrow?: boolean; color?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.8} markerEnd={arrow ? "url(#arr)" : undefined} />;
}

/* ---------- resolution ---------- */

function Resolution({ title }: { title: string }) {
  return (
    <Frame w={760} h={400} title={title}>
      <Box x={110} y={130} w={150} text="¬P ∨ Q" />
      <Box x={290} y={130} w={110} text="P" />
      <Box x={470} y={130} w={150} text="¬Q ∨ R" />
      <Box x={650} y={130} w={130} text="¬R" stroke={RED} />
      <text x={650} y={172} textAnchor="middle" fontSize={13} fill={RED}>
        negated query
      </text>
      <Edge x1={110} y1={150} x2={190} y2={218} />
      <Edge x1={290} y1={150} x2={210} y2={218} />
      <Edge x1={470} y1={150} x2={550} y2={218} />
      <Edge x1={650} y1={150} x2={570} y2={218} />
      <Box x={200} y={240} w={110} text="Q" />
      <Box x={560} y={240} w={110} text="¬Q" />
      <Edge x1={200} y1={260} x2={370} y2={328} />
      <Edge x1={560} y1={260} x2={390} y2={328} />
      <Box x={380} y={350} w={150} text="{ }  empty" fill={GREEN} stroke={GREEN} color="#fff" bold />
    </Frame>
  );
}

/* ---------- unification ---------- */

function Unify({ title }: { title: string }) {
  return (
    <Frame w={760} h={400} title={title}>
      <Box x={200} y={130} w={240} text="Knows(John, x)" size={18} />
      <Box x={560} y={130} w={280} text="Knows(y, Mother(y))" size={18} />
      <Edge x1={200} y1={152} x2={360} y2={218} />
      <Edge x1={560} y1={152} x2={400} y2={218} />
      <Box x={380} y={242} w={360} h={44} text="θ = { y/John, x/Mother(John) }" fill="#e8f5e9" bold size={18} />
      <Edge x1={380} y1={266} x2={380} y2={318} />
      <Box x={380} y={342} w={380} h={44} text="Knows(John, Mother(John))" fill={GREEN} color="#fff" bold size={18} />
    </Frame>
  );
}

/* ---------- CNF steps ---------- */

function Cnf({ title }: { title: string }) {
  const steps = [
    ["1. Eliminate →", "∀x (¬Animal(x) ∨ ∃y Loves(x, y))"],
    ["2. Move ¬ inwards", "no change"],
    ["3. Standardize variables", "no change"],
    ["4. Skolemize", "∀x (¬Animal(x) ∨ Loves(x, F(x)))"],
    ["5. Drop ∀", "¬Animal(x) ∨ Loves(x, F(x))"],
    ["6. Distribute ∨ over ∧", "¬Animal(x) ∨ Loves(x, F(x))"],
  ];
  return (
    <Frame w={900} h={470} title={title}>
      <text x={450} y={102} textAnchor="middle" fontSize={17} fill={INK}>
        ∀x (Animal(x) → ∃y Loves(x, y))
      </text>
      {steps.map(([h, ex], i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 160 + col * 290;
        const y = 190 + row * 150;
        return (
          <g key={h}>
            <rect x={x - 130} y={y - 50} width={260} height={100} rx={10} fill="#fff" stroke={GREEN} strokeWidth={2} />
            <rect x={x - 130} y={y - 50} width={260} height={34} rx={10} fill={GREEN} />
            <rect x={x - 130} y={y - 26} width={260} height={10} fill={GREEN} />
            <text x={x} y={y - 27} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fff">
              {h}
            </text>
            <text x={x} y={y + 22} textAnchor="middle" fontSize={ex.length > 30 ? 13 : 15} fill={INK}>
              {ex}
            </text>
            {col < 2 && <Edge x1={x + 132} y1={y} x2={x + 158} y2={y} />}
          </g>
        );
      })}
      <path d="M740 240 C 740 280, 160 260, 160 286" fill="none" stroke={INK} strokeWidth={1.8} markerEnd="url(#arr)" />
    </Frame>
  );
}

/* ---------- forward chaining ---------- */

function Forward({ title }: { title: string }) {
  const P: Record<string, [number, number]> = { A: [100, 160], B: [100, 300], L: [260, 230], M: [420, 300], P: [560, 200], Q: [690, 200] };
  const E = [
    ["A", "L"],
    ["B", "L"],
    ["B", "M"],
    ["L", "M"],
    ["L", "P"],
    ["M", "P"],
    ["P", "Q"],
  ];
  return (
    <Frame w={780} h={380} title={title}>
      {E.map(([u, v]) => {
        const [x1, y1] = P[u];
        const [x2, y2] = P[v];
        const d = Math.hypot(x2 - x1, y2 - y1);
        const k = 30 / d;
        return <Edge key={u + v} x1={x1 + (x2 - x1) * k} y1={y1 + (y2 - y1) * k} x2={x2 - (x2 - x1) * k} y2={y2 - (y2 - y1) * k} />;
      })}
      {Object.entries(P).map(([n, [x, y]]) => {
        const fact = n === "A" || n === "B";
        const goal = n === "Q";
        return (
          <g key={n}>
            <circle cx={x} cy={y} r={26} fill={goal ? "#f9a825" : fact ? GREEN : "#fff"} stroke={GREEN} strokeWidth={3} />
            <text x={x} y={y + 7} textAnchor="middle" fontSize={21} fontWeight={700} fill={fact || goal ? "#fff" : INK}>
              {n}
            </text>
          </g>
        );
      })}
      <text x={100} y={355} textAnchor="middle" fontSize={14} fill={INK}>
        known facts
      </text>
      <text x={690} y={255} textAnchor="middle" fontSize={14} fill={INK}>
        goal
      </text>
    </Frame>
  );
}

/* ---------- backward chaining ---------- */

function Backward({ title }: { title: string }) {
  const fact = { fill: "#e8f5e9" };
  return (
    <Frame w={960} h={430} title={title}>
      <Box x={480} y={120} w={200} text="Criminal(Robert)" fill={GREEN} color="#fff" bold />
      {[120, 360, 600, 840].map((x) => (
        <Edge key={x} x1={480} y1={140} x2={x} y2={208} />
      ))}
      <Box x={120} y={230} w={190} text="American(Robert)" {...fact} />
      <Box x={360} y={230} w={150} text="Weapon(T1)" />
      <Box x={600} y={230} w={220} text="Sells(Robert, T1, A)" />
      <Box x={840} y={230} w={150} text="Hostile(A)" />
      <Edge x1={360} y1={250} x2={360} y2={318} />
      <Edge x1={600} y1={250} x2={540} y2={318} />
      <Edge x1={600} y1={250} x2={680} y2={318} />
      <Edge x1={840} y1={250} x2={840} y2={318} />
      <Box x={360} y={340} w={150} text="Missile(T1)" {...fact} />
      <Box x={530} y={340} w={150} text="Missile(T1)" {...fact} />
      <Box x={690} y={340} w={150} text="Owns(A, T1)" {...fact} />
      <Box x={850} y={340} w={190} text="Enemy(A, America)" {...fact} />
      <rect x={40} y={390} width={18} height={14} rx={3} fill="#e8f5e9" stroke={GREEN} />
      <text x={66} y={402} fontSize={14} fill={INK}>
        known fact
      </text>
    </Frame>
  );
}

/* ---------- game tree ---------- */

function Game({ title, pruned = [] }: { title: string; pruned?: number[] }) {
  const leaves = [3, 12, 8, 2, 4, 6, 14, 5, 2];
  const minVals = pruned.length ? ["3", "≤ 2", "2"] : ["3", "2", "2"];
  const rootY = 125;
  const minY = 235;
  const leafY = 345;
  const minX = [180, 440, 700];
  const tri = (x: number, y: number, up: boolean) =>
    up ? `${x},${y - 26} ${x - 30},${y + 22} ${x + 30},${y + 22}` : `${x},${y + 26} ${x - 30},${y - 22} ${x + 30},${y - 22}`;
  return (
    <Frame w={880} h={420} title={title}>
      {minX.map((x) => (
        <line key={x} x1={440} y1={rootY + 22} x2={x} y2={minY - 22} stroke={INK} strokeWidth={2} />
      ))}
      {leaves.map((v, i) => {
        const p = Math.floor(i / 3);
        const x = minX[p] + ((i % 3) - 1) * 78;
        const cut = pruned.includes(i);
        return (
          <g key={i} opacity={cut ? 0.55 : 1}>
            <line x1={minX[p]} y1={minY + 26} x2={x} y2={leafY - 20} stroke={cut ? RED : INK} strokeWidth={2} strokeDasharray={cut ? "6 5" : undefined} />
            <rect x={x - 22} y={leafY - 20} width={44} height={40} fill="#fff" stroke={cut ? RED : INK} strokeWidth={2} />
            <text x={x} y={leafY + 7} textAnchor="middle" fontSize={18} fontWeight={600} fill={INK}>
              {v}
            </text>
            {cut && (
              <g stroke={RED} strokeWidth={3}>
                <line x1={(minX[p] + x) / 2 - 9} y1={(minY + leafY) / 2 - 9} x2={(minX[p] + x) / 2 + 9} y2={(minY + leafY) / 2 + 9} />
                <line x1={(minX[p] + x) / 2 + 9} y1={(minY + leafY) / 2 - 9} x2={(minX[p] + x) / 2 - 9} y2={(minY + leafY) / 2 + 9} />
              </g>
            )}
          </g>
        );
      })}
      <polygon points={tri(440, rootY, true)} fill={GREEN} />
      <text x={440} y={rootY + 15} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fff">
        3
      </text>
      <text x={500} y={rootY + 6} fontSize={15} fontWeight={700} fill={GREEN}>
        MAX
      </text>
      {minX.map((x, i) => (
        <g key={x}>
          <polygon points={tri(x, minY, false)} fill="#fff" stroke={GREEN} strokeWidth={2.5} />
          <text x={x} y={minY - 2} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
            {minVals[i]}
          </text>
        </g>
      ))}
      <text x={60} y={minY + 5} fontSize={15} fontWeight={700} fill={GREEN}>
        MIN
      </text>
      {pruned.length > 0 && (
        <text x={440} y={405} textAnchor="middle" fontSize={15} fill={RED}>
          Leaves 4 and 6 are pruned because 2 ≤ α = 3
        </text>
      )}
    </Frame>
  );
}

export default function Figure({ spec }: { spec: FigureSpec }) {
  switch (spec.kind) {
    case "puzzle":
      return <Puzzle {...spec} />;
    case "ttt":
      return <TicTacToe {...spec} />;
    case "tree":
      return <Tree {...spec} />;
    case "weighted":
      return <Weighted {...spec} />;
    case "vacuum":
      return <Vacuum {...spec} />;
    case "queens":
      return <Queens {...spec} />;
    case "truth":
      return <Truth {...spec} />;
    case "resolution":
      return <Resolution {...spec} />;
    case "unify":
      return <Unify {...spec} />;
    case "cnf":
      return <Cnf {...spec} />;
    case "forward":
      return <Forward {...spec} />;
    case "backward":
      return <Backward {...spec} />;
    case "game":
      return <Game {...spec} />;
  }
}
