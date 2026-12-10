// Article illustrations, drawn as SVG in the style of the site's diagram cards.

import type { ReactNode } from "react";

export type FigureSpec =
  | { kind: "ga"; title: string }
  | { kind: "pso"; title: string }
  | { kind: "aco"; title: string }
  | { kind: "cuckoo"; title: string }
  | { kind: "gwo"; title: string }
  | { kind: "pca"; title: string }
  | { kind: "gea"; title: string };

const GREEN = "#2f8d46";
const PALE = "#e3f3ea";
const MINT = "#a8d8b6";
const INK = "#273239";
const RED = "#e53935";
const LINE = "#9aa3a8";
const SOFT = "#d5dadd";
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
          <marker id="arr-grey" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill={LINE} />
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

function Label({ x, y, children, size = 16, color = INK, weight = 600, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; color?: string; weight?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color}>
      {children}
    </text>
  );
}

function Arrow({ x1, y1, x2, y2, color = "grey", width = 2, dash }: { x1: number; y1: number; x2: number; y2: number; color?: "grey" | "ink" | "red" | "green"; width?: number; dash?: string }) {
  const stroke = { grey: LINE, ink: INK, red: RED, green: GREEN }[color];
  const marker = { grey: "arr-grey", ink: "arr", red: "arr-red", green: "arr-green" }[color];
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={width} strokeDasharray={dash} markerEnd={`url(#${marker})`} />;
}

/* ---------- genetic algorithm: selection, crossover, mutation ---------- */

const BIT = 26;

// fills: one colour per bit (parent origin), red marks a mutated bit
function Bits({ x, y, bits, fills, flip, cut }: { x: number; y: number; bits: string; fills?: string[]; flip?: number; cut?: number }) {
  return (
    <g>
      {bits.split("").map((b, i) => (
        <g key={i}>
          <rect x={x + i * BIT} y={y} width={BIT} height={BIT} fill={i === flip ? "#fdecea" : (fills?.[i] ?? "#fff")} stroke={i === flip ? RED : INK} strokeWidth={i === flip ? 2.2 : 1.4} />
          <text x={x + i * BIT + BIT / 2} y={y + 19} textAnchor="middle" fontSize={17} fontWeight={i === flip ? 700 : 500} fill={i === flip ? RED : INK}>
            {b}
          </text>
        </g>
      ))}
      {cut !== undefined && <line x1={x + cut * BIT} y1={y - 6} x2={x + cut * BIT} y2={y + BIT + 6} stroke={RED} strokeWidth={2} strokeDasharray="4 3" />}
    </g>
  );
}

function GA({ title }: { title: string }) {
  const pop = [
    ["01101", 13, 169, false],
    ["11000", 24, 576, true],
    ["01000", 8, 64, false],
    ["10011", 19, 361, true],
  ] as const;
  const A = PALE; // genes from parent 1
  const B = SOFT; // genes from parent 2
  return (
    <Frame w={900} h={440} title={title}>
      {/* population */}
      <Label x={171} y={112}>Population</Label>
      {pop.map(([bits, x, f, picked], i) => {
        const y = 132 + i * 50;
        return (
          <g key={bits}>
            {picked && <rect x={40} y={y - 7} width={262} height={40} rx={8} fill="none" stroke={GREEN} strokeWidth={2.4} />}
            <Bits x={52} y={y} bits={bits} />
            <Label x={196} y={y + 19} size={17} weight={500} anchor="start">
              {`x=${x}`}
            </Label>
            <Label x={290} y={y + 19} size={17} weight={700} anchor="end" color={picked ? GREEN : INK}>
              {`f=${f}`}
            </Label>
          </g>
        );
      })}
      <Label x={171} y={350} size={16} weight={500} color={GREEN}>
        Selected: the two fittest
      </Label>

      <Arrow x1={312} y1={212} x2={360} y2={212} />

      {/* crossover */}
      <Label x={442} y={112}>Crossover</Label>
      <Bits x={377} y={132} bits="11000" fills={[A, A, A, A, A]} cut={2} />
      <Bits x={377} y={172} bits="10011" fills={[B, B, B, B, B]} cut={2} />
      <Label x={442} y={224} size={16} weight={500} color={RED}>
        cut after bit 2
      </Label>
      <Arrow x1={442} y1={231} x2={442} y2={248} />
      <Bits x={377} y={256} bits="10000" fills={[B, B, A, A, A]} />
      <Bits x={377} y={298} bits="11011" fills={[A, A, B, B, B]} />
      <rect x={367} y={290} width={150} height={42} rx={8} fill="none" stroke={GREEN} strokeWidth={2.4} />
      <Label x={530} y={317} size={17} weight={500} anchor="start">
        x=27
      </Label>

      <Arrow x1={580} y1={311} x2={655} y2={311} />

      {/* mutation */}
      <Label x={735} y={270}>Mutation</Label>
      <Bits x={670} y={298} bits="11011" fills={[A, A, B, B, B]} />
      <Label x={810} y={317} size={17} weight={500} anchor="start">
        f=729
      </Label>
      <Arrow x1={735} y1={330} x2={735} y2={352} color="red" />
      <Bits x={670} y={362} bits="11111" fills={[A, A, B, B, B]} flip={2} />
      <Label x={810} y={381} size={17} weight={700} anchor="start" color={GREEN}>
        f=961
      </Label>
      <Label x={735} y={420} size={16} weight={500} color={RED}>
        bit 3 flipped: x = 31, the maximum
      </Label>
    </Frame>
  );
}

/* ---------- particle swarm ---------- */

function PSO({ title }: { title: string }) {
  const g = [250, 262]; // optimum / gbest region
  const particles: [number, number, number, number][] = [
    [110, 170, 30, 22],
    [380, 150, -30, 25],
    [420, 330, -34, -14],
    [150, 360, 30, -22],
    [300, 210, -14, 14],
    [190, 250, 22, 4],
    [330, 300, -22, -10],
    [90, 290, 34, -6],
  ];
  // the zoomed particle: its three pulls and the resulting move (head to tail sum)
  const P = [540, 300];
  const pbest = [600, 230];
  const gbest = [770, 200];
  const inertia = [90, 35];
  const cog = [30, -35];
  const soc = [92, -40];
  const end = [P[0] + inertia[0] + cog[0] + soc[0], P[1] + inertia[1] + cog[1] + soc[1]];
  return (
    <Frame w={880} h={445} title={title}>
      {/* swarm over the contours of f */}
      {[160, 120, 80, 40].map((r, i) => (
        <ellipse key={r} cx={g[0]} cy={g[1]} rx={r * 1.15} ry={r * 0.78} fill={i === 3 ? PALE : "none"} stroke={SOFT} strokeWidth={1.6} />
      ))}
      {particles.map(([x, y, dx, dy], i) => (
        <g key={i}>
          <Arrow x1={x} y1={y} x2={x + dx} y2={y + dy} color="green" width={2} />
          <circle cx={x} cy={y} r={7} fill={INK} />
        </g>
      ))}
      <path d={star(g[0], g[1], 13, 6)} fill={GREEN} />
      <Label x={g[0]} y={g[1] + 32} size={17} color={GREEN}>
        gbest
      </Label>
      <Label x={250} y={418} size={16} weight={500} color="#5b666c">
        Particles (dots) move toward better values of f
      </Label>

      <line x1={480} y1={100} x2={480} y2={410} stroke={SOFT} strokeWidth={1.5} />

      {/* one particle's velocity update */}
      <Label x={680} y={112}>New velocity of one particle</Label>
      <circle cx={pbest[0]} cy={pbest[1]} r={8} fill="#fff" stroke={INK} strokeWidth={2.2} />
      <Label x={pbest[0] - 14} y={pbest[1] - 4} size={17} anchor="end">
        pbest
      </Label>
      <path d={star(gbest[0], gbest[1], 12, 5.5)} fill={GREEN} />
      <Label x={gbest[0]} y={gbest[1] - 18} size={17} color={GREEN}>
        gbest
      </Label>
      <line x1={P[0]} y1={P[1]} x2={pbest[0]} y2={pbest[1]} stroke={SOFT} strokeWidth={1.4} strokeDasharray="5 4" />
      <line x1={P[0]} y1={P[1]} x2={gbest[0]} y2={gbest[1]} stroke={SOFT} strokeWidth={1.4} strokeDasharray="5 4" />
      {/* head-to-tail: inertia, cognitive, social */}
      <Arrow x1={P[0]} y1={P[1]} x2={P[0] + inertia[0]} y2={P[1] + inertia[1]} color="ink" width={2.4} />
      <Arrow x1={P[0] + inertia[0]} y1={P[1] + inertia[1]} x2={P[0] + inertia[0] + cog[0]} y2={P[1] + inertia[1] + cog[1]} color="grey" width={2.4} />
      <Arrow x1={P[0] + inertia[0] + cog[0]} y1={P[1] + inertia[1] + cog[1]} x2={end[0]} y2={end[1]} color="green" width={2.4} />
      <Arrow x1={P[0]} y1={P[1]} x2={end[0]} y2={end[1]} color="red" width={3} />
      <circle cx={P[0]} cy={P[1]} r={8} fill={INK} />
      <Label x={P[0] - 6} y={P[1] + 28} size={17}>
        x(t)
      </Label>
      <circle cx={end[0]} cy={end[1]} r={7} fill={RED} />
      <Label x={end[0] + 14} y={end[1] + 5} size={17} color={RED} anchor="start">
        x(t+1)
      </Label>
      {/* legend */}
      {[
        [INK, "inertia  w·v"],
        [LINE, "cognitive  c₁r₁(pbest − x)"],
        [GREEN, "social  c₂r₂(gbest − x)"],
        [RED, "new velocity v(t+1)"],
      ].map(([c, t], i) => (
        <g key={t}>
          <rect x={495} y={350 + i * 22} width={22} height={4} fill={c} />
          <Label x={525} y={357 + i * 22} size={16} weight={500} anchor="start">
            {t}
          </Label>
        </g>
      ))}
    </Frame>
  );
}

function star(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

/* ---------- ant colony ---------- */

function Ant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={1.6} strokeLinecap="round">
      {[-6, 0, 6].map((dx) => (
        <g key={dx}>
          <line x1={dx} y1={0} x2={dx - 4} y2={-11} />
          <line x1={dx} y1={0} x2={dx - 4} y2={11} />
        </g>
      ))}
      <ellipse cx={-11} cy={0} rx={7} ry={5} fill={INK} stroke="none" />
      <ellipse cx={0} cy={0} rx={5} ry={4} fill={INK} stroke="none" />
      <ellipse cx={10} cy={0} rx={6} ry={5} fill={INK} stroke="none" />
      <line x1={15} y1={-2} x2={22} y2={-9} />
      <line x1={15} y1={2} x2={22} y2={9} />
    </g>
  );
}

function ACO({ title }: { title: string }) {
  const c: Record<string, [number, number]> = { A: [200, 130], B: [360, 190], C: [320, 335], D: [150, 355], E: [70, 240] };
  const tour = ["A", "B", "C", "D", "E", "A"];
  const others = [
    ["A", "C"],
    ["A", "D"],
    ["B", "D"],
    ["B", "E"],
    ["C", "E"],
  ];
  // ant at city i choosing among three cities (alpha = 1, beta = 2)
  const i: [number, number] = [570, 270];
  const choices = [
    { to: [620, 183] as const, tau: "0.8", d: 2, p: "0.38" },
    { to: [619, 261] as const, tau: "0.3", d: 1, p: "0.56" },
    { to: [743, 370] as const, tau: "0.5", d: 4, p: "0.06" },
  ];
  return (
    <Frame w={880} h={450} title={title}>
      {others.map(([a, b]) => (
        <line key={a + b} x1={c[a][0]} y1={c[a][1]} x2={c[b][0]} y2={c[b][1]} stroke={LINE} strokeWidth={1.3} strokeDasharray="5 5" />
      ))}
      {tour.slice(0, -1).map((a, k) => {
        const b = tour[k + 1];
        return <line key={a + b} x1={c[a][0]} y1={c[a][1]} x2={c[b][0]} y2={c[b][1]} stroke={GREEN} strokeWidth={7} strokeLinecap="round" opacity={0.9} />;
      })}
      {Object.entries(c).map(([n, [x, y]]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={18} fill="#fff" stroke={INK} strokeWidth={2.2} />
          <Label x={x} y={y + 6} size={17} weight={700}>
            {n}
          </Label>
        </g>
      ))}
      <Label x={215} y={408} size={16} weight={500} color="#5b666c">
        Thick green edges hold the most pheromone
      </Label>
      <Label x={215} y={430} size={16} weight={600} color={GREEN}>
        Best tour: A → B → C → D → E → A
      </Label>

      <line x1={450} y1={100} x2={450} y2={410} stroke={SOFT} strokeWidth={1.5} />

      <Label x={660} y={112}>Ant at city i picks the next city</Label>
      {/* a visited city: not allowed */}
      <line x1={i[0]} y1={i[1]} x2={500} y2={170} stroke={SOFT} strokeWidth={1.4} strokeDasharray="4 4" />
      <circle cx={500} cy={170} r={13} fill="#eceff1" stroke={LINE} strokeWidth={1.6} />
      <Label x={500} y={150} size={15} weight={500} color={LINE}>
        visited
      </Label>
      {choices.map(({ to, tau, d, p }) => {
        const strong = p === "0.56";
        return (
          <g key={p}>
            <line x1={i[0]} y1={i[1]} x2={to[0]} y2={to[1]} stroke={strong ? GREEN : INK} strokeWidth={strong ? 3 : 1.6} strokeDasharray={strong ? undefined : "6 4"} />
            <circle cx={to[0]} cy={to[1]} r={13} fill="#fff" stroke={INK} strokeWidth={2} />
            <Label x={to[0] + 22} y={to[1] - 4} size={16} weight={500} anchor="start">
              τ = {tau}, d = {d}
            </Label>
            <Label x={to[0] + 22} y={to[1] + 15} size={17} weight={700} anchor="start" color={strong ? GREEN : INK}>
              P = {p}
            </Label>
          </g>
        );
      })}
      <circle cx={i[0]} cy={i[1]} r={22} fill={PALE} stroke={GREEN} strokeWidth={2} />
      <Ant x={i[0]} y={i[1]} />
      <Label x={i[0] - 34} y={i[1] + 5} size={16} weight={700} anchor="end">
        i
      </Label>
      <Label x={660} y={430} size={16} weight={500} color="#5b666c">
        α = 1, β = 2: the nearest city wins most often
      </Label>
    </Frame>
  );
}

/* ---------- cuckoo search ---------- */

function Nest({ x, y, egg = "#fff", bad }: { x: number; y: number; egg?: string; bad?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={y - 9} rx={6} ry={8} fill={egg} stroke={INK} strokeWidth={1.4} />
      <path d={`M${x - 16} ${y - 6} Q${x} ${y + 12} ${x + 16} ${y - 6}`} fill="#c8a27a" stroke="#8a6a48" strokeWidth={1.6} />
      {bad && (
        <g stroke={RED} strokeWidth={3.2} strokeLinecap="round">
          <line x1={x - 11} y1={y - 22} x2={x + 11} y2={y} />
          <line x1={x + 11} y1={y - 22} x2={x - 11} y2={y} />
        </g>
      )}
    </g>
  );
}

function Cuckoo({ title }: { title: string }) {
  // 2-D Lévy walk: clusters of short steps joined by rare long jumps
  const walk: [number, number][] = [
    [80, 190], [92, 182], [88, 200], [101, 196], [97, 212], [110, 205],
    [235, 150], [246, 158], [240, 170], [252, 164], [258, 176],
    [210, 318], [221, 312], [216, 326], [229, 330], [224, 343], [236, 338],
    [110, 360], [118, 352], [124, 364],
  ];
  // 1-D landscape f(x) on the right (screen y grows as f falls)
  const L = 380;
  const R = 840;
  const fy = (t: number) => 270 - 55 * Math.cos(5 * Math.PI * t) + 55 * Math.exp(-(((t - 0.6) / 0.07) ** 2));
  const pts = Array.from({ length: 121 }, (_, k) => {
    const t = k / 120;
    return `${(L + t * (R - L)).toFixed(1)},${fy(t).toFixed(1)}`;
  });
  const at = (t: number): [number, number] => [L + t * (R - L), fy(t)];
  const nests = [0.08, 0.38, 0.47, 0.75];
  const [hx, hy] = at(0.08);
  const [sx, sy] = at(0.12);
  const [gx, gy] = at(0.6);
  return (
    <Frame w={880} h={440} title={title}>
      <Label x={180} y={112}>Lévy flight</Label>
      <polyline points={walk.map((p) => p.join(",")).join(" ")} fill="none" stroke={GREEN} strokeWidth={2} strokeLinejoin="round" />
      {walk.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={k === 0 ? 6 : 3} fill={k === 0 ? INK : GREEN} />
      ))}
      <Label x={180} y={402} size={16} weight={500} color="#5b666c">
        Many short steps, a few long jumps
      </Label>

      <line x1={340} y1={100} x2={340} y2={410} stroke={SOFT} strokeWidth={1.5} />

      <Label x={610} y={112}>Nests on f(x), minimizing</Label>
      <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={2.4} />
      {nests.map((t) => {
        const [x, y] = at(t);
        return <Nest key={t} x={x} y={y} egg={t === 0.38 ? "#fff" : PALE} bad={t === 0.38} />;
      })}
      <Label x={at(0.38)[0]} y={at(0.38)[1] - 30} size={16} color={RED}>
        worst: abandoned
      </Label>
      {/* Lévy flight from the nest at t = 0.08: a short hop, then a long jump */}
      <path d={`M${hx} ${hy - 14} Q${(hx + sx) / 2} ${hy - 50} ${sx} ${sy - 14}`} fill="none" stroke={GREEN} strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#arr-green)" />
      <path d={`M${sx} ${sy - 14} Q${(sx + gx) / 2} ${130} ${gx + 6} ${gy - 22}`} fill="none" stroke={GREEN} strokeWidth={2.4} strokeDasharray="6 4" markerEnd="url(#arr-green)" />
      <Nest x={gx} y={gy} egg={GREEN} />
      <Label x={gx - 26} y={gy + 2} size={16} color={GREEN} anchor="end">
        new egg: global minimum
      </Label>
      <Label x={at(0.2)[0]} y={at(0.2)[1] + 26} size={15} weight={500} color="#5b666c">
        local minimum
      </Label>
    </Frame>
  );
}

/* ---------- grey wolf optimizer ---------- */

function Wolf({ x, y, label, fill, text = "#fff", r = 17 }: { x: number; y: number; label: string; fill: string; text?: string; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={1.6} />
      <Label x={x} y={y + 6} size={17} weight={700} color={text}>
        {label}
      </Label>
    </g>
  );
}

function GWO({ title }: { title: string }) {
  // pyramid
  const top = 110;
  const base = 390;
  const cx = 190;
  const half = 150;
  const levels = [
    ["α", "best solution", GREEN, "#fff"],
    ["β", "second best", MINT, INK],
    ["δ", "third best", PALE, INK],
    ["ω", "all other wolves", "#eceff1", INK],
  ] as const;
  const lh = (base - top) / 4;
  const xAt = (y: number) => (half * (y - top)) / (base - top);
  // encircling
  const prey = [640, 265];
  const a: [number, number] = [575, 180];
  const b: [number, number] = [715, 190];
  const d: [number, number] = [700, 345];
  const w: [number, number] = [500, 340];
  const X = [
    [560, 215],
    [680, 215],
    [665, 325],
  ];
  const nx = (X[0][0] + X[1][0] + X[2][0]) / 3;
  const ny = (X[0][1] + X[1][1] + X[2][1]) / 3;
  return (
    <Frame w={880} h={430} title={title}>
      {levels.map(([g, t, fill, ink], k) => {
        const y0 = top + k * lh;
        const y1 = y0 + lh;
        return (
          <g key={g}>
            <path d={`M${cx - xAt(y0)} ${y0} L${cx + xAt(y0)} ${y0} L${cx + xAt(y1)} ${y1} L${cx - xAt(y1)} ${y1} Z`} fill={fill} stroke="#fff" strokeWidth={3} />
            <Label x={cx} y={y0 + lh / 2 + (k === 0 ? 18 : 7)} size={k === 0 ? 20 : 20} weight={700} color={ink}>
              {g}
            </Label>
            <Label x={cx + xAt(y0 + lh / 2) + 16} y={y0 + lh / 2 + 6} size={16} weight={500} anchor="start">
              {t}
            </Label>
          </g>
        );
      })}

      <line x1={430} y1={100} x2={430} y2={410} stroke={SOFT} strokeWidth={1.5} />

      <Label x={650} y={112}>One ω wolf moves</Label>
      {[110, 75, 40].map((r) => (
        <circle key={r} cx={prey[0]} cy={prey[1]} r={r} fill="none" stroke={SOFT} strokeWidth={1.4} />
      ))}
      <path d={star(prey[0], prey[1], 11, 5)} fill={RED} opacity={0.75} />
      <Label x={prey[0] + 16} y={prey[1] + 26} size={15} weight={500} color={RED} anchor="start">
        prey (unknown optimum)
      </Label>
      {X.map(([x, y], k) => (
        <g key={k}>
          <line x1={w[0]} y1={w[1]} x2={x} y2={y} stroke={LINE} strokeWidth={1.3} strokeDasharray="5 4" />
          <circle cx={x} cy={y} r={6} fill="#fff" stroke={INK} strokeWidth={1.8} />
          <Label x={x + (k === 1 ? 12 : -10)} y={y + (k === 1 ? 22 : -9)} size={16} weight={600} anchor={k === 1 ? "start" : "end"}>
            {`X${"₁₂₃"[k]}`}
          </Label>
        </g>
      ))}
      <Wolf x={a[0]} y={a[1]} label="α" fill={GREEN} />
      <Wolf x={b[0]} y={b[1]} label="β" fill={MINT} text={INK} />
      <Wolf x={d[0]} y={d[1]} label="δ" fill={PALE} text={INK} />
      <Wolf x={w[0]} y={w[1]} label="ω" fill="#eceff1" text={INK} />
      <Arrow x1={w[0] + 16} y1={w[1] - 12} x2={nx - 10} y2={ny + 8} color="green" width={2.6} />
      <circle cx={nx} cy={ny} r={8} fill={GREEN} />
      <Label x={790} y={392} size={16} weight={500} color="#5b666c" anchor="end">
        New position = (X₁ + X₂ + X₃) / 3
      </Label>
    </Frame>
  );
}

/* ---------- parallel cellular ---------- */

function Grid({ x, y, n, cell, color }: { x: number; y: number; n: number; cell: number; color: (r: number, c: number) => string }) {
  return (
    <g>
      {Array.from({ length: n * n }, (_, k) => {
        const r = Math.floor(k / n);
        const c = k % n;
        return <rect key={k} x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill={color(r, c)} stroke="#c2c8cc" strokeWidth={1} />;
      })}
    </g>
  );
}

function PCA({ title }: { title: string }) {
  const nb = (moore: boolean) => (r: number, c: number) => {
    const dr = Math.abs(r - 2);
    const dc = Math.abs(c - 2);
    if (!dr && !dc) return INK;
    if (moore ? dr <= 1 && dc <= 1 : dr + dc === 1) return MINT;
    return "#fff";
  };
  const spread = (t: number) => (r: number, c: number) => {
    const dist = Math.abs(r - 3) + Math.abs(c - 3);
    if (!dist) return GREEN;
    return dist <= t ? MINT : "#fff";
  };
  return (
    <Frame w={880} h={400} title={title}>
      <Label x={190} y={112}>Neighbourhoods</Label>
      <Grid x={50} y={140} n={5} cell={24} color={nb(false)} />
      <Label x={110} y={290} size={17}>von Neumann</Label>
      <Label x={110} y={310} size={15} weight={500} color="#5b666c">4 neighbours</Label>
      <Grid x={210} y={140} n={5} cell={24} color={nb(true)} />
      <Label x={270} y={290} size={17}>Moore</Label>
      <Label x={270} y={310} size={15} weight={500} color="#5b666c">8 neighbours</Label>

      <line x1={370} y1={100} x2={370} y2={380} stroke={SOFT} strokeWidth={1.5} />

      <Label x={620} y={112}>The best cell spreads its information</Label>
      {[0, 1, 2].map((t) => {
        const gx = 400 + t * 158;
        return (
          <g key={t}>
            <Grid x={gx} y={140} n={7} cell={18} color={spread(t)} />
            <Label x={gx + 63} y={290} size={17}>
              {`t = ${t}`}
            </Label>
            {t < 2 && <Arrow x1={gx + 132} y1={203} x2={gx + 152} y2={203} />}
          </g>
        );
      })}
      <Label x={620} y={330} size={16} weight={500} color="#5b666c">
        Every cell updates at the same time, using only its neighbours
      </Label>
      <rect x={400} y={350} width={14} height={14} fill={GREEN} />
      <Label x={420} y={362} size={15} weight={500} anchor="start">best cell</Label>
      <rect x={500} y={350} width={14} height={14} fill={MINT} />
      <Label x={520} y={362} size={15} weight={500} anchor="start">cells influenced by it</Label>
    </Frame>
  );
}

/* ---------- gene expression ---------- */

function GEA({ title }: { title: string }) {
  const gene = ["+", "×", "a", "−", "b", "a", "b", "a", "b"];
  // tree level of each symbol (K-expression read level by level); -1 = not used
  const level = [0, 1, 1, 2, 2, 3, 3, -1, -1];
  const tint = [GREEN, MINT, PALE, "#fff"];
  const cell = 30;
  const gx = 40;
  const gy = 175;
  const nodes: { s: string; x: number; y: number; l: number }[] = [
    { s: "+", x: 510, y: 145, l: 0 },
    { s: "×", x: 460, y: 210, l: 1 },
    { s: "a", x: 570, y: 210, l: 1 },
    { s: "−", x: 415, y: 275, l: 2 },
    { s: "b", x: 505, y: 275, l: 2 },
    { s: "a", x: 380, y: 340, l: 3 },
    { s: "b", x: 450, y: 340, l: 3 },
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [3, 5],
    [3, 6],
  ];
  return (
    <Frame w={900} h={420} title={title}>
      <Label x={gx + (cell * 9) / 2} y={130}>Chromosome (genotype)</Label>
      {gene.map((s, k) => (
        <g key={k}>
          <rect x={gx + k * cell} y={gy} width={cell} height={cell} fill={level[k] < 0 ? "#eceff1" : tint[level[k]]} stroke={INK} strokeWidth={1.4} />
          <Label x={gx + k * cell + cell / 2} y={gy + 21} size={17} weight={700} color={level[k] === 0 ? "#fff" : level[k] < 0 ? LINE : INK}>
            {s}
          </Label>
        </g>
      ))}
      {/* head / tail brackets */}
      <path d={`M${gx} ${gy + 46} v8 h${cell * 4 - 3} v-8`} fill="none" stroke={INK} strokeWidth={1.5} />
      <Label x={gx + cell * 2} y={gy + 74} size={16} weight={500}>head (h = 4)</Label>
      <path d={`M${gx + cell * 4 + 3} ${gy + 46} v8 h${cell * 5 - 3} v-8`} fill="none" stroke={INK} strokeWidth={1.5} />
      <Label x={gx + cell * 6.5} y={gy + 74} size={16} weight={500}>tail (t = 5)</Label>
      <Label x={gx + cell * 8} y={gy - 10} size={14} weight={500} color={LINE}>not used</Label>
      <Label x={gx + (cell * 9) / 2} y={gy + 120} size={15} weight={500} color="#5b666c">Colour = tree level the symbol fills</Label>

      <Arrow x1={gx + cell * 9 + 8} y1={gy + 15} x2={352} y2={gy + 15} />
      <Label x={gx + cell * 9 + 4} y={gy - 10} size={15} weight={500} anchor="start" color="#5b666c">express</Label>

      {edges.map(([p, c]) => (
        <line key={c} x1={nodes[p].x} y1={nodes[p].y} x2={nodes[c].x} y2={nodes[c].y} stroke={INK} strokeWidth={1.8} />
      ))}
      {nodes.map((n, k) => (
        <g key={k}>
          <circle cx={n.x} cy={n.y} r={19} fill={tint[n.l]} stroke={INK} strokeWidth={1.8} />
          <Label x={n.x} y={n.y + 6} size={18} weight={700} color={n.l === 0 ? "#fff" : INK}>
            {n.s}
          </Label>
        </g>
      ))}
      <Label x={480} y={392} size={15} weight={500} color="#5b666c">Expression tree</Label>

      <Arrow x1={598} y1={245} x2={640} y2={245} />
      <Label x={757} y={200} size={17}>Phenotype</Label>
      <rect x={652} y={218} width={210} height={52} rx={8} fill="#fff" stroke={GREEN} strokeWidth={2.2} />
      <Label x={757} y={251} size={21} weight={700} color={INK}>
        (a − b) × b + a
      </Label>
      <Label x={757} y={300} size={16} weight={500} color="#5b666c">
        fitness = how well this formula
      </Label>
      <Label x={757} y={319} size={16} weight={500} color="#5b666c">
        solves the problem
      </Label>
    </Frame>
  );
}

export default function Figure({ spec }: { spec: FigureSpec }) {
  switch (spec.kind) {
    case "ga":
      return <GA {...spec} />;
    case "pso":
      return <PSO {...spec} />;
    case "aco":
      return <ACO {...spec} />;
    case "cuckoo":
      return <Cuckoo {...spec} />;
    case "gwo":
      return <GWO {...spec} />;
    case "pca":
      return <PCA {...spec} />;
    case "gea":
      return <GEA {...spec} />;
  }
}
