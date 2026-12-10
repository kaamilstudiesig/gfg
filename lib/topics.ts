// Every article on the site: the seven Bio Inspired Systems lab algorithms (BMSCE 23CS5BSBIS syllabus),
// in syllabus order. Text supports **bold**, `code` and *italic*. Math lines support _{sub}, ^{sup},
// _x, ^x and \frac{top}{bottom}.

import type { FigureSpec } from "@/components/Figure";

export type Block =
  | string
  | { ul: string[] }
  | { ol: string[] }
  | { note: string }
  | { table: string[][] }
  | { math: string[] };
export type Section = { h: string; blocks: Block[] };

export type Topic = {
  slug: string;
  lab: number; // experiment number in the syllabus
  title: string; // article h1
  nav: string; // name in the sidebar
  short: string; // top strip label
  intro: Block[];
  figure: FigureSpec;
  sections: Section[];
};

export const topics: Topic[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    slug: "genetic-algorithm",
    lab: 1,
    title: "Genetic Algorithm for Optimization Problems",
    nav: "Genetic Algorithm (GA)",
    short: "Genetic Algorithm",
    intro: [
      "A **Genetic Algorithm (GA)** borrows the idea of natural selection: in every generation the fitter individuals are more likely to reproduce, and their children form the next generation. Over many generations the population drifts toward better and better solutions.",
      "GAs are used for optimization and search problems where the search space is too large to try every answer. In this lab the GA finds the **maximum value of a mathematical function**.",
    ],
    figure: { kind: "ga", title: "One Generation of a Genetic Algorithm" },
    sections: [
      {
        h: "Biological Inspiration",
        blocks: [
          "Each term from genetics maps to one part of the algorithm:",
          {
            table: [
              ["In nature", "In a Genetic Algorithm"],
              ["Individual", "One candidate solution"],
              ["Chromosome", "The encoded solution, for example the bit string `01101`"],
              ["Gene", "One position (bit or variable) in the chromosome"],
              ["Fitness", "How good the solution is: the value of the objective function"],
              ["Natural selection", "Fitter individuals are picked more often as parents"],
              ["Reproduction", "**Crossover** mixes the genes of two parents"],
              ["Mutation", "A random change to a gene, which keeps the population varied"],
            ],
          },
        ],
      },
      {
        h: "Parameters",
        blocks: [
          {
            table: [
              ["Parameter", "Meaning"],
              ["Population size (N)", "Number of chromosomes in each generation"],
              ["Crossover rate ($p_{c}$)", "Probability that two selected parents are recombined"],
              ["Mutation rate ($p_{m}$)", "Probability that a single gene is flipped"],
              ["Generations (G)", "How many times the evolve loop runs"],
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** write the function to optimize and decide how a solution is encoded (for example, x as a binary string).",
              "**Initialize parameters:** set the population size, mutation rate, crossover rate and number of generations.",
              "**Create the initial population:** generate N random chromosomes.",
              "**Evaluate fitness:** decode every chromosome and compute its fitness.",
              "**Selection:** choose parents, giving fitter chromosomes a higher chance (roulette wheel, tournament or rank selection).",
              "**Crossover:** with probability $p_{c}$, cut two parents at a random point and swap their tails to make two children.",
              "**Mutation:** flip each gene of a child with a small probability $p_{m}$, so the search does not get stuck.",
              "**Iterate:** the children become the next generation. Repeat steps 4 to 7 for G generations or until the best fitness stops improving.",
              "**Output the best solution:** report the best chromosome seen in any generation, its decoded value and its fitness.",
            ],
          },
        ],
      },
      {
        h: "Selection Probability",
        blocks: [
          "In **roulette wheel selection** each chromosome gets a slice of the wheel in proportion to its fitness, so the chance of picking chromosome i is:",
          { math: ["p_{i} = \\frac{f_{i}}{Σ_{j=1}^{N} f_{j}}"] },
          "**Tournament selection** instead picks k random chromosomes and keeps the fittest. It works even when fitness values are negative.",
        ],
      },
      {
        h: "Worked Example",
        blocks: [
          "Maximize **f(x) = x²** for whole numbers 0 ≤ x ≤ 31. Five bits are enough to store any x in this range, so each chromosome is a 5-bit string.",
          {
            table: [
              ["Chromosome", "x", "f(x) = x²"],
              ["`01101`", "13", "169"],
              ["`11000`", "24", "576"],
              ["`01000`", "8", "64"],
              ["`10011`", "19", "361"],
            ],
          },
          {
            ul: [
              "**Selection** picks the two fittest, `11000` (576) and `10011` (361), as parents.",
              "**Crossover** after the second bit: `11|000` + `10|011` gives the children `11011` (x = 27, f = 729) and `10000` (x = 16).",
              "**Mutation** flips the third bit of `11011` to give `11111`: x = 31, f(x) = **961**, the maximum. Neither parent had a 1 in that position.",
            ],
          },
          { note: "Crossover combines good parts of existing solutions; mutation is what lets the GA reach values that no parent carries." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 2 */
  {
    slug: "particle-swarm-optimization",
    lab: 2,
    title: "Particle Swarm Optimization for Function Optimization",
    nav: "Particle Swarm Optimization (PSO)",
    short: "PSO",
    intro: [
      "**Particle Swarm Optimization (PSO)** is modelled on birds flocking or fish schooling. No single bird knows where the food is, but every bird remembers the best spot it has found and can see where the flock as a whole is doing best. Moving toward both, the flock closes in on the food.",
      "In PSO each **particle** is a candidate solution that flies through the search space. Step by step it improves its position using its own experience and the swarm's, until the swarm settles on the optimum of a mathematical function.",
    ],
    figure: { kind: "pso", title: "Particle Swarm Optimization" },
    sections: [
      {
        h: "Key Terms",
        blocks: [
          {
            table: [
              ["Term", "Meaning"],
              ["Particle", "One candidate solution"],
              ["Position ($x_{i}$)", "Where the particle is in the search space: its current solution"],
              ["Velocity ($v_{i}$)", "The direction and size of its next move"],
              ["Personal best ($pbest_{i}$)", "The best position this particle has ever visited"],
              ["Global best (gbest)", "The best position any particle in the swarm has visited"],
            ],
          },
        ],
      },
      {
        h: "Parameters",
        blocks: [
          {
            table: [
              ["Parameter", "Meaning"],
              ["Number of particles (N)", "Size of the swarm"],
              ["Inertia weight (w)", "How much of the old velocity is kept. High w explores, low w fine-tunes"],
              ["Cognitive coefficient (c₁)", "Pull toward the particle's own best position"],
              ["Social coefficient (c₂)", "Pull toward the swarm's best position"],
              ["Maximum iterations (T)", "How many times the swarm moves"],
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** write the function to optimize and the search range.",
              "**Initialize parameters:** set N, w, c₁, c₂ and T.",
              "**Initialize particles:** give every particle a random position and velocity inside the range. Each particle's pbest starts at its own position.",
              "**Evaluate fitness:** compute f(x) for every particle. Update pbest where the new position is better, and set gbest to the best pbest.",
              "**Update velocities and positions** with the two equations below.",
              "**Iterate:** repeat steps 4 and 5 for T iterations or until gbest stops improving.",
              "**Output the best solution:** report gbest and its objective value f(gbest).",
            ],
          },
        ],
      },
      {
        h: "Velocity and Position Update",
        blocks: [
          {
            math: [
              "v_{i}^{t+1} = w v_{i}^{t} + c_{1} r_{1} (pbest_{i} − x_{i}^{t}) + c_{2} r_{2} (gbest − x_{i}^{t})",
              "x_{i}^{t+1} = x_{i}^{t} + v_{i}^{t+1}",
            ],
          },
          "r₁ and r₂ are fresh random numbers between 0 and 1. The new velocity is the sum of three parts:",
          {
            ul: [
              "**Inertia** (w v): keep moving the way you were going.",
              "**Cognitive** (c₁ r₁ (pbest − x)): turn back toward your own best spot.",
              "**Social** (c₂ r₂ (gbest − x)): head toward the swarm's best spot.",
            ],
          },
        ],
      },
      {
        h: "Worked Example",
        blocks: [
          "Minimize **f(x) = x² − 6x + 13** for −10 ≤ x ≤ 10. Rewriting it as f(x) = (x − 3)² + 4 shows the answer: the minimum is **f = 4 at x = 3**.",
          "Particles start spread over [−10, 10]. Whichever lands closest to 3 becomes gbest, the others accelerate toward it, and over the iterations every particle's position converges near x = 3.",
          { note: "If particles fly past the edge of the range, clip their position back to the boundary. Many implementations also cap the speed at a maximum velocity." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 3 */
  {
    slug: "ant-colony-optimization",
    lab: 3,
    title: "Ant Colony Optimization for the Traveling Salesman Problem",
    nav: "Ant Colony Optimization (ACO)",
    short: "Ant Colony",
    intro: [
      "Ants find the shortest path between their nest and food without any map. Each ant lays a chemical trail called **pheromone** as it walks, and other ants prefer stronger trails. Ants on a shorter path come back sooner, so that path collects pheromone faster, attracts more ants and wins.",
      "**Ant Colony Optimization (ACO)** copies this to solve the **Traveling Salesman Problem (TSP)**: find the shortest route that visits every city exactly once and returns to the starting city.",
    ],
    figure: { kind: "aco", title: "Ant Colony Optimization" },
    sections: [
      {
        h: "Parameters",
        blocks: [
          {
            table: [
              ["Parameter", "Meaning"],
              ["Number of ants (m)", "How many tours are built in each iteration"],
              ["Pheromone importance (α)", "How strongly ants follow pheromone"],
              ["Heuristic importance (β)", "How strongly ants prefer nearby cities"],
              ["Evaporation rate (ρ)", "Fraction of pheromone that fades each iteration, 0 < ρ < 1"],
              ["Initial pheromone (τ₀)", "The same starting value on every edge"],
              ["Maximum iterations", "How many times the colony builds tours"],
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** list the cities with their coordinates and compute the distance $d_{ij}$ between every pair.",
              "**Initialize parameters:** set m, α, β, ρ, and put τ₀ on every edge.",
              "**Construct solutions:** each ant starts at a city and repeatedly picks an unvisited city j with the probability $P_{ij}$ below.",
              "**Complete each tour:** when every city is visited the ant returns to its start. Compute its tour length $L_{k}$.",
              "**Update pheromones:** evaporate all trails, then let each ant deposit pheromone on the edges it used. Shorter tours deposit more.",
              "**Iterate:** repeat steps 3 to 5 for the maximum number of iterations or until the best tour stops improving.",
              "**Output the best solution:** report the shortest tour found and its length.",
            ],
          },
        ],
      },
      {
        h: "Choosing the Next City",
        blocks: [
          "An ant at city i moves to an unvisited city j with probability:",
          { math: ["P_{ij} = \\frac{τ_{ij}^{α} η_{ij}^{β}}{Σ_{k ∈ allowed} τ_{ik}^{α} η_{ik}^{β}}", "η_{ij} = \\frac{1}{d_{ij}}"] },
          {
            ul: [
              "$τ_{ij}$ is the pheromone on edge (i, j); $η_{ij}$ is its **visibility**, which is high for nearby cities.",
              "*allowed* is the set of cities the ant has not visited yet.",
              "The choice is random, not greedy. That is what lets different ants try different tours.",
            ],
          },
          "In the figure (α = 1, β = 2), the closest city wins most often even though a farther city has more pheromone.",
        ],
      },
      {
        h: "Pheromone Update",
        blocks: [
          "First every trail evaporates, then every ant k adds pheromone to the edges of its tour:",
          {
            math: [
              "τ_{ij} ← (1 − ρ) τ_{ij}",
              "τ_{ij} ← τ_{ij} + Σ_{k=1}^{m} Δτ_{ij}^{k}",
              "Δτ_{ij}^{k} = \\frac{Q}{L_{k}}  if ant k used edge (i, j), otherwise 0",
            ],
          },
          "Q is a constant and $L_{k}$ is the length of ant k's tour, the sum of $d_{ij}$ over its edges.",
          { note: "Evaporation slowly erases old, poor trails, so the colony does not lock onto the first route it finds." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 4 */
  {
    slug: "cuckoo-search",
    lab: 4,
    title: "Cuckoo Search (CS) Algorithm",
    nav: "Cuckoo Search (CS)",
    short: "Cuckoo Search",
    intro: [
      "Some cuckoo species never build a nest. They lay their eggs in the nests of other birds, a habit called **brood parasitism**. If the host bird spots the strange egg, it throws the egg out or abandons the nest and builds a new one elsewhere.",
      "**Cuckoo Search (CS)** turns this into an optimizer for continuous functions. Each egg in a nest is a candidate solution, new eggs are laid using **Lévy flights**, and the worst nests are abandoned. It is used in engineering design, machine learning and data mining.",
    ],
    figure: { kind: "cuckoo", title: "Cuckoo Search" },
    sections: [
      {
        h: "The Three Rules",
        blocks: [
          "Cuckoo Search simplifies the birds' behaviour into three rules:",
          {
            ol: [
              "Each cuckoo lays one egg at a time and drops it in a randomly chosen nest.",
              "The best nests, holding the best eggs (solutions), are carried over to the next generation.",
              "The number of host nests is fixed. A host discovers a cuckoo egg with probability $p_{a}$, and that nest is replaced by a new random one.",
            ],
          },
        ],
      },
      {
        h: "Lévy Flights",
        blocks: [
          "A **Lévy flight** is a random walk whose step lengths come from a heavy-tailed distribution: most steps are short, but now and then one is very long. Short steps search carefully around a good nest, and the rare long jumps escape local minima and reach far parts of the search space.",
          { math: ["x_{i}^{new} = x_{i} + α ⊕ Lévy(λ)"] },
          "α > 0 is the step size, scaled to the problem; ⊕ means entry-by-entry multiplication; λ (usually 1 < λ ≤ 3) controls how heavy the tail is. Lévy steps are commonly generated with **Mantegna's algorithm**.",
        ],
      },
      {
        h: "Parameters",
        blocks: [
          {
            table: [
              ["Parameter", "Meaning"],
              ["Number of nests (n)", "Population size"],
              ["Discovery probability ($p_{a}$)", "Fraction of the worst nests abandoned each iteration"],
              ["Step size (α)", "Scale of each Lévy flight"],
              ["Maximum iterations (MaxIter)", "How many times the loop runs"],
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** the objective function f(x) to minimize or maximize, with x a point in d dimensions.",
              "**Initialize parameters:** n, $p_{a}$ and MaxIter.",
              "**Initialize population:** place n nests at random positions in the search space.",
              "**Evaluate fitness:** compute f(x) for every nest.",
              "**Generate new solutions:** let a cuckoo make a Lévy flight from a nest. If the new egg is better than a randomly chosen nest, it replaces that nest.",
              "**Abandon worst nests:** a fraction $p_{a}$ of the worst nests is discarded and rebuilt at new random positions.",
              "**Iterate:** repeat steps 4 to 6 for MaxIter iterations or until convergence, updating the best nest whenever a better one appears.",
              "**Output the best solution:** report the best nest $x^{*}$ and its value $f(x^{*})$.",
            ],
          },
          { note: "Cuckoo Search has very few parameters to tune: apart from the population size, mainly $p_{a}$." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 5 */
  {
    slug: "grey-wolf-optimizer",
    lab: 5,
    title: "Grey Wolf Optimizer (GWO)",
    nav: "Grey Wolf Optimizer (GWO)",
    short: "Grey Wolf",
    intro: [
      "Grey wolves live and hunt in packs with a strict social order. The **Grey Wolf Optimizer (GWO)** is a swarm intelligence algorithm that copies this hierarchy and the way the pack tracks, encircles and attacks its prey.",
      "The three best solutions found so far lead the search, and every other wolf moves according to where they are. GWO works well on continuous optimization problems in engineering, data analysis and machine learning.",
    ],
    figure: { kind: "gwo", title: "Grey Wolf Optimizer" },
    sections: [
      {
        h: "Social Hierarchy",
        blocks: [
          {
            table: [
              ["Wolf", "Role in the pack", "Role in GWO"],
              ["α (alpha)", "Leader, makes the decisions", "Best solution so far"],
              ["β (beta)", "Helps the alpha", "Second-best solution"],
              ["δ (delta)", "Scouts, sentinels, hunters", "Third-best solution"],
              ["ω (omega)", "The rest of the pack", "All other solutions; they follow α, β and δ"],
            ],
          },
          "The real position of the prey (the optimum) is unknown, so GWO assumes that α, β and δ have the best idea of where it is.",
        ],
      },
      {
        h: "Encircling the Prey",
        blocks: [
          "With a single leader $X_{p}$, a wolf at X moves as:",
          {
            math: [
              "D = |C · X_{p} − X|",
              "X(t + 1) = X_{p} − A · D",
              "A = 2a · r_{1} − a,    C = 2 · r_{2}",
              "a = 2 − \\frac{2t}{MaxIter}",
            ],
          },
          "r₁ and r₂ are random numbers in [0, 1], and a falls linearly from 2 to 0 over the run.",
          {
            ul: [
              "When |A| > 1 the wolf can move away from the leader: **exploration**, searching for other prey.",
              "When |A| < 1 it closes in: **exploitation**, attacking the prey. As a shrinks, the pack shifts from exploring to attacking.",
            ],
          },
        ],
      },
      {
        h: "Position Update with α, β and δ",
        blocks: [
          "Each wolf works out one candidate step toward each of the three leaders and moves to their average:",
          {
            math: [
              "D_{α} = |C_{1} · X_{α} − X|,   X_{1} = X_{α} − A_{1} · D_{α}",
              "D_{β} = |C_{2} · X_{β} − X|,   X_{2} = X_{β} − A_{2} · D_{β}",
              "D_{δ} = |C_{3} · X_{δ} − X|,   X_{3} = X_{δ} − A_{3} · D_{δ}",
              "X(t + 1) = \\frac{X_{1} + X_{2} + X_{3}}{3}",
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** the objective function f(x) to minimize or maximize.",
              "**Initialize parameters:** number of wolves N and maximum iterations MaxIter.",
              "**Initialize population:** place N wolves at random positions.",
              "**Evaluate fitness:** compute f for every wolf and rank them. The top three become α, β and δ.",
              "**Update positions:** update a, then A and C, then move every wolf with the three-leader rule above.",
              "**Iterate:** repeat steps 4 and 5 for MaxIter iterations or until the improvement is tiny.",
              "**Output the best solution:** report the alpha's position $x^{*} = X_{α}$ and its value $f(x^{*})$.",
            ],
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 6 */
  {
    slug: "parallel-cellular-algorithms",
    lab: 6,
    title: "Parallel Cellular Algorithms and Programs",
    nav: "Parallel Cellular Algorithms",
    short: "Parallel Cellular",
    intro: [
      "Biological cells work side by side, all at once, and each one reacts only to the cells around it. **Parallel Cellular Algorithms** use the same idea, borrowed from **cellular automata**, to solve optimization problems.",
      "The population lives on a grid. Each cell holds one candidate solution and updates it using only its neighbours, so good solutions spread across the grid step by step, like a substance diffusing through tissue. Because every cell can update at the same time, these algorithms suit large problems running on parallel hardware such as multi-core CPUs and GPUs.",
    ],
    figure: { kind: "pca", title: "Parallel Cellular Algorithm" },
    sections: [
      {
        h: "Key Concepts",
        blocks: [
          {
            table: [
              ["Concept", "Meaning"],
              ["Cell", "One candidate solution, placed at a fixed spot on the grid"],
              ["Grid", "The 2-D (or 1-D) arrangement of all cells, often wrapped around at the edges"],
              ["Neighbourhood", "The cells a cell can see: **von Neumann** (4 neighbours) or **Moore** (8 neighbours)"],
              ["Update rule", "How a cell computes its next state from its own state and its neighbours'"],
              ["Parallel update", "All cells change together, each reading only the states from the previous step"],
            ],
          },
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** the function to optimize.",
              "**Initialize parameters:** number of cells, grid size, neighbourhood structure and number of iterations.",
              "**Initialize population:** give every cell a random position in the solution space.",
              "**Evaluate fitness:** compute the fitness of every cell.",
              "**Update states:** each cell looks at its neighbours and applies the update rule to get its new state.",
              "**Iterate:** repeat steps 4 and 5 for a fixed number of iterations or until convergence.",
              "**Output the best solution:** report the best cell found in any iteration.",
            ],
          },
        ],
      },
      {
        h: "An Example Update Rule",
        blocks: [
          "The syllabus leaves the rule open. One simple choice moves every cell part of the way toward the best cell in its neighbourhood N(i):",
          { math: ["x_{i}^{t+1} = x_{i}^{t} + α (x_{best}^{N(i)} − x_{i}^{t}),    0 < α ≤ 1"] },
          {
            ul: [
              "Keep the new state only if it is fitter than the old one.",
              "Add a small random change so the grid does not collapse onto one point too early.",
            ],
          },
          "Other rules mix in genetic operators: a cell picks a parent from its neighbours, crosses over with it and keeps the better child. This is the **cellular genetic algorithm**.",
        ],
      },
      {
        h: "Why it Runs in Parallel",
        blocks: [
          "During one step a cell only **reads** its neighbours' old states and **writes** its own new state. No two cells write to the same place, so all cells can be updated at once. Keep two copies of the grid, read from one and write to the other, then swap them.",
          { note: "A small neighbourhood slows the spread of the best solution, which keeps the population varied for longer. A larger one converges faster but risks settling on a local optimum." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 7 */
  {
    slug: "gene-expression-algorithms",
    lab: 7,
    title: "Optimization via Gene Expression Algorithms",
    nav: "Gene Expression Algorithms (GEA)",
    short: "Gene Expression",
    intro: [
      "In living organisms, the information stored in DNA is **expressed** as proteins, which do the actual work in the cell. The DNA is the code; the protein is what the code produces.",
      "**Gene Expression Algorithms (GEA)** keep the same split. A solution is stored as a simple string of symbols (the **genotype**), and a separate **gene expression** step translates it into a working solution (the **phenotype**), such as a formula or a decision rule. Selection, crossover and mutation act on the strings; fitness is measured on what they express. GEA is used in engineering, data analysis and machine learning.",
    ],
    figure: { kind: "gea", title: "Gene Expression: Genotype to Phenotype" },
    sections: [
      {
        h: "Key Terms",
        blocks: [
          {
            table: [
              ["Term", "Meaning"],
              ["Gene", "A part of the encoded solution"],
              ["Chromosome", "The complete encoded solution: a string of genes"],
              ["Population", "A set of chromosomes"],
              ["Gene expression", "Translating a chromosome into a working solution (expression, model or rule)"],
              ["Fitness", "How good the expressed solution is"],
            ],
          },
        ],
      },
      {
        h: "How a Chromosome is Expressed",
        blocks: [
          "A common encoding, taken from **Gene Expression Programming**, makes each gene a fixed-length string with a **head** and a **tail**. The head may hold functions (`+`, `−`, `×`, …) and terminals (variables such as a and b); the tail holds terminals only. If h is the head length and n the largest number of arguments any function takes, the tail length is:",
          { math: ["t = h (n − 1) + 1"] },
          "This guarantees that every string, however it is mutated, expresses a valid formula.",
          {
            ol: [
              "Put the first symbol at the root of the expression tree.",
              "Fill the tree level by level, left to right: each function takes as many of the next symbols as it has arguments.",
              "Stop when every branch ends in a terminal. Any symbols left over are not used.",
            ],
          },
          "In the figure, h = 4 and n = 2, so t = 5. The gene `+ × a − b a b a b` expresses **(a − b) × b + a**; its last two symbols are not used.",
        ],
      },
      {
        h: "Implementation Steps",
        blocks: [
          {
            ol: [
              "**Define the problem:** a function to minimize or maximize, or data to fit.",
              "**Initialize parameters:** population size, number of genes (chromosome length), mutation rate, crossover rate and number of generations.",
              "**Initialize population:** generate random genetic sequences.",
              "**Evaluate fitness:** express each chromosome and score the result.",
              "**Selection:** pick parents by fitness (roulette wheel or tournament).",
              "**Crossover:** swap parts of two parent chromosomes to make offspring.",
              "**Mutation:** randomly change symbols in the offspring, keeping functions out of the tail.",
              "**Gene expression:** translate the new chromosomes into working solutions.",
              "**Iterate:** repeat selection, crossover, mutation and expression for the set number of generations or until convergence.",
              "**Output the best solution:** report the best chromosome, the solution it expresses and its fitness.",
            ],
          },
        ],
      },
      {
        h: "Measuring Fitness",
        blocks: [
          "When GEA evolves a formula to predict a value, fitness is based on the prediction error over n data samples, where $y_{i}$ is the true value and $ŷ_{i}$ the formula's output:",
          { math: ["MAE = \\frac{1}{n} Σ_{i=1}^{n} |y_{i} − ŷ_{i}|", "RMSE = √( \\frac{1}{n} Σ_{i=1}^{n} (y_{i} − ŷ_{i})^{2} )"] },
          "A lower error means a fitter chromosome. For yes/no rules, accuracy or F1-score is used instead.",
        ],
      },
      {
        h: "GA vs GEA",
        blocks: [
          {
            table: [
              ["", "Genetic Algorithm", "Gene Expression Algorithm"],
              ["What evolves", "The solution itself (e.g. the bits of x)", "A code string that is expressed into a solution"],
              ["Typical output", "Values of variables", "A formula, model or rule"],
              ["Extra step", "None", "Gene expression (genotype → phenotype)"],
            ],
          },
        ],
      },
    ],
  },
];
