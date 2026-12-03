// Every article on the site. The Python code lives in /programs/*.py and the sample output in
// lib/outputs.json (made by scripts/capture_output.py). Both are read at build time.
// Text supports **bold** and `code`.

import type { FigureSpec } from "@/components/Figure";

export type Block = string | { ul: string[] } | { ol: string[] } | { note: string } | { table: string[][] };
export type Section = { h: string; blocks: Block[] };

export type Program = {
  slug: string;
  file: string;
  title: string; // article h1
  nav: string; // short name in the sidebar
  input: string; // sample input, typed line by line
  inputNote?: string;
  intro?: Block[]; // replaces the group intro
  figure?: FigureSpec;
  approach: Section[];
  approachTitle: string; // heading above the code
  time: string;
  space: string;
  ref?: string; // GeeksforGeeks article path for further reading
};

export type Group = {
  id: string;
  title: string; // sidebar heading
  short: string; // top strip label
  intro: Block[];
  figure?: FigureSpec;
  programs: Program[];
};

const PUZZLE_INTRO: Block[] = [
  "Given a 3×3 board with 8 tiles (numbered 1 to 8) and one empty space, the objective is to reach the goal configuration by sliding tiles into the empty space. A tile can move only if it is directly **left, right, above or below** the empty space.",
  "Each arrangement of the board is a **state**. Sliding a tile gives a new state, so the puzzle becomes a search over a graph of states where every move costs 1. Not every start can reach every goal: a move never changes the parity of the number of inversions, so the programs check this first and report unsolvable boards straight away.",
];

const BFS_FIG: FigureSpec = {
  kind: "puzzle",
  title: "8 Puzzle Problem",
  boards: [
    [1, 2, 3, 0, 4, 6, 7, 5, 8],
    [1, 2, 3, 4, 0, 6, 7, 5, 8],
    [1, 2, 3, 4, 5, 6, 7, 0, 8],
    [1, 2, 3, 4, 5, 6, 7, 8, 0],
  ],
  labels: ["Step 1: Initial", "Step 2", "Step 3", "Step 4: Final"],
};

const ASTAR_FIG: FigureSpec = {
  kind: "puzzle",
  title: "8 Puzzle using A*",
  boards: [
    [2, 8, 3, 1, 6, 4, 7, 0, 5],
    [2, 8, 3, 1, 0, 4, 7, 6, 5],
    [2, 0, 3, 1, 8, 4, 7, 6, 5],
    [0, 2, 3, 1, 8, 4, 7, 6, 5],
    [1, 2, 3, 0, 8, 4, 7, 6, 5],
    [1, 2, 3, 8, 0, 4, 7, 6, 5],
  ],
  labels: ["Initial", "Up", "Up", "Left", "Down", "Right: Goal"],
};

const GRAPH_INTRO: Block[] = [
  "Uninformed (blind) search explores a graph using only its structure. It has no idea how close a node is to the goal. The four classic strategies differ only in the **order** in which they pick the next node to expand.",
  "All four programs below read the graph as adjacency lines such as `A: B C`, where the children are listed in the order they should be explored, then ask for a start and a goal node.",
];

const WEIGHTED_INTRO: Block[] = [
  "Informed search uses a **heuristic** h(n), an estimate of the cost from node n to the goal, to decide which node to expand next. The graph programs read weighted edges as `FROM TO COST` and one heuristic value per node.",
];

export const groups: Group[] = [
  {
    id: "games",
    title: "Tic-Tac-Toe",
    short: "Tic-Tac-Toe",
    intro: [],
    programs: [
      {
        slug: "tic-tac-toe",
        file: "tic_tac_toe.py",
        title: "Tic-Tac-Toe Game in Python",
        nav: "Tic-Tac-Toe (two players)",
        input: "0\n0\n1\n1\n0\n1\n2\n2\n0\n2",
        intro: [
          "Tic-Tac-Toe is played on a 3×3 grid by two players, **O** and **X**, who take turns marking an empty cell. The first player to get three of their marks in a row, column or diagonal wins. If all 9 cells fill up with no line, the game is a draw.",
        ],
        figure: {
          kind: "ttt",
          title: "Tic-Tac-Toe",
          board: ["O", "O", "O", "", "X", "", "", "", "X"],
          win: [0, 1, 2],
        },
        approachTitle: "Two Player Game using a 3×3 Matrix",
        approach: [
          {
            h: "Approach",
            blocks: [
              "The board is stored as a 3×3 matrix where `-1` marks an empty cell and the cell holds `'O'` or `'X'` once played. O moves first.",
              {
                ol: [
                  "Print the board, then ask the current player for a **row** and a **column** (0 to 2).",
                  "If the cell is inside the board and empty, place the mark. Otherwise ask again.",
                  "After every move, check the row and column of that cell and both diagonals for three equal marks.",
                  "Switch players. If 9 moves are made without a winner, declare a draw.",
                ],
              },
            ],
          },
        ],
        time: "O(1) per move, since the board is always 3×3.",
        space: "O(1)",
        ref: "python/python-implementation-automatic-tic-tac-toe-game-using-random-number",
      },
      {
        slug: "tic-tac-toe-ai",
        file: "tic_tac_toe_ai.py",
        title: "Tic-Tac-Toe AI using Minimax in Python",
        nav: "Tic-Tac-Toe (vs AI, Minimax)",
        input: "1\n9\n3\n8",
        inputNote: "Each line is one move by you (X), as a cell number from 1 to 9, read left to right and top to bottom. The AI (O) answers after each move.",
        intro: [
          "In this version you play **X** against the computer, which plays **O**. The computer never picks a move at random: before every move it uses the **Minimax** algorithm to look at every possible way the rest of the game can go, and picks the move with the best guaranteed result.",
        ],
        figure: {
          kind: "ttt",
          title: "Tic-Tac-Toe AI",
          board: ["X", "O", "X", "O", "O", "O", "", "X", "X"],
          win: [3, 4, 5],
        },
        approachTitle: "Playing against the Computer using Minimax",
        approach: [
          {
            h: "Approach",
            blocks: [
              "The board is a list of 9 cells, numbered 1 to 9 for the player. `is_winner` checks the 8 possible lines (3 rows, 3 columns, 2 diagonals).",
              {
                ol: [
                  "The player enters a cell number. Out-of-range or filled cells are rejected and asked again.",
                  "After the player's move, check for a win or a full board.",
                  "For the AI's move, `best_move` tries O in every empty cell and scores it with `minimax`.",
                  "`minimax` keeps playing both sides recursively: O (maximiser) wants +1, X (minimiser) wants −1, and a full board with no line scores 0.",
                  "The AI plays the cell with the highest score, then the game checks for a win or tie again.",
                ],
              },
              { note: "Because the AI searches the complete game tree, it can never lose. The best a player can do against it is a tie." },
            ],
          },
        ],
        time: "O(b^d) per AI move, where b is the number of empty cells and d the moves left (at most 9! positions).",
        space: "O(d) for the recursion, at most 9 levels deep.",
        ref: "dsa/finding-optimal-move-in-tic-tac-toe-using-minimax-algorithm-in-game-theory",
      },
      {
        slug: "tic-tac-toe-best-move",
        file: "tic_tac_toe_best_move.py",
        title: "Finding the Optimal Move in Tic-Tac-Toe using Minimax",
        nav: "Tic-Tac-Toe (best move)",
        input: "x o x\no o x\n_ _ _",
        inputNote: "Enter the board one row per line, cells separated by spaces: `x`, `o`, or `_` for an empty cell. The program prints the best move for x as [row, column], counting from 0.",
        intro: [
          "Given any Tic-Tac-Toe position, this program finds the **best move** for player **x**. It scores each possible move with the **Minimax** algorithm and returns the cell of the highest-scoring one.",
        ],
        figure: {
          kind: "ttt",
          title: "Best Move for x",
          board: ["X", "O", "X", "O", "O", "X", "", "", ""],
          best: 8,
        },
        approachTitle: "Finding the Best Move with Minimax",
        approach: [
          {
            h: "Evaluation Function",
            blocks: [
              "`evaluate` scores a board from x's point of view: **+10** if x has three in a line, **−10** if o has, and **0** otherwise.",
            ],
          },
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "For every empty cell, place x there and call `minimax` with o to move next.",
                  "`minimax` returns the score of the board if someone has won, or 0 if the board is full.",
                  "Otherwise it tries every empty cell for the side to move: the maximiser (x) keeps the highest score, the minimiser (o) keeps the lowest.",
                  "A win is scored `10 − depth` and a loss `−10 + depth`, so x prefers the **quickest win** and the **slowest loss**.",
                  "The cell with the highest score is returned as `[row, col]`.",
                ],
              },
              "In the sample board, x wins at once by playing the bottom-right cell [2, 2], completing the right column.",
            ],
          },
        ],
        time: "O(b^d), where b is the number of empty cells and d the depth of the game tree (at most 9).",
        space: "O(d) for the recursion.",
        ref: "dsa/finding-optimal-move-in-tic-tac-toe-using-minimax-algorithm-in-game-theory",
      },
      {
        slug: "tic-tac-toe-pruning",
        file: "tic_tac_toe_pruning.py",
        title: "Tic-Tac-Toe Best Move using Alpha-Beta Pruning",
        nav: "Tic-Tac-Toe (alpha-beta)",
        input: "x o x\no o x\n_ _ _",
        inputNote: "Enter the board one row per line, as 3 characters from `x`, `o` and `_` (spaces are optional). Rows with any other input are asked again.",
        intro: [
          "This program finds the same best move as plain Minimax, but faster. It adds **Alpha-Beta pruning**, which skips branches of the game tree that cannot change the final decision.",
        ],
        figure: {
          kind: "ttt",
          title: "Best Move with Alpha-Beta",
          board: ["X", "O", "X", "O", "O", "X", "", "", ""],
          best: 8,
        },
        approachTitle: "Minimax with Alpha-Beta Pruning",
        approach: [
          {
            h: "Alpha and Beta",
            blocks: [
              {
                ul: [
                  "**α (alpha)** is the best score the maximiser (x) is already sure of. It starts at −1000.",
                  "**β (beta)** is the best score the minimiser (o) is already sure of. It starts at +1000.",
                ],
              },
            ],
          },
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "`findBestMove` places x in each empty cell and calls `minimax(board, 0, False, -1000, 1000)`.",
                  "At a max node, after each child update `alpha = max(alpha, best)`. At a min node, update `beta = min(beta, best)`.",
                  "As soon as `beta <= alpha`, stop looking at the remaining children of that node. The opponent would never let the game reach them.",
                  "Scores use the same `10 − depth` and `−10 + depth` rule as plain Minimax, so the chosen move is identical.",
                ],
              },
              { note: "Pruning never changes the answer. It only reduces how many boards are evaluated." },
            ],
          },
        ],
        time: "O(b^(d/2)) with the best move ordering, O(b^d) in the worst case.",
        space: "O(d) for the recursion.",
        ref: "dsa/minimax-algorithm-in-game-theory-set-4-alpha-beta-pruning",
      },
      {
        slug: "tic-tac-toe-goal",
        file: "tic_tac_toe_goal.py",
        title: "Goal Based Agent for Tic-Tac-Toe",
        nav: "Tic-Tac-Toe (goal based)",
        input: "XX-O-----",
        inputNote: "Enter the board as 9 characters read left to right, top to bottom: `X`, `O`, and `-`, `_` or `.` for an empty cell. Press Enter on its own for an empty board. The answer is a cell index from 0 to 8.",
        intro: [
          "A **goal based agent** picks its action by asking which move brings it closer to its goal, here *win the game, or at least do not lose*. Instead of searching the whole game tree like Minimax, it checks a short list of goals in order of importance and plays the first move that meets one.",
        ],
        figure: {
          kind: "ttt",
          title: "Goal Based Agent",
          board: ["X", "X", "", "O", "", "", "", "", ""],
          best: 2,
        },
        approachTitle: "Choosing a Move by Goal Priority",
        approach: [
          {
            h: "Approach",
            blocks: [
              "The board is a list of 9 cells. Since X always moves first, the player to move is X when the counts of X and O are equal, and O otherwise. `find_winning_move(mark)` scans the 8 lines for one holding two of `mark` and one empty cell.",
              {
                ol: [
                  "**Win:** if the current player can complete a line, play there.",
                  "**Block:** if the opponent could complete a line on their next move, play there to stop it.",
                  "**Centre:** if the centre (index 4) is empty, take it.",
                  "**Corner:** otherwise take the first empty corner (0, 2, 6, 8).",
                  "**Any:** otherwise take any empty cell. If none is left, the board is full.",
                ],
              },
              "In the sample board X has two marks and O has one, so it is O's turn. O cannot win in one move, but X threatens the top row, so the agent blocks at index 2.",
              { note: "The rules are fast, O(1) per move, but unlike Minimax they do not look ahead, so a player who sets up two threats at once (a fork) can still beat this agent." },
            ],
          },
        ],
        time: "O(1), since only the 8 lines of a 3×3 board are checked.",
        space: "O(1)",
        ref: "artificial-intelligence/agents-artificial-intelligence",
      },
    ],
  },
  {
    id: "8-puzzle",
    title: "8 Puzzle Problem",
    short: "8 Puzzle",
    intro: PUZZLE_INTRO,
    figure: BFS_FIG,
    programs: [
      {
        slug: "8-puzzle-bfs",
        file: "puzzle_bfs.py",
        title: "8 Puzzle Problem using BFS",
        nav: "8 Puzzle using BFS",
        input: "1 2 3\n0 4 6\n7 5 8\n1 2 3\n4 5 6\n7 8 0",
        approachTitle: "[Naive Approach] Using BFS - O(n!) Time and O(n!) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Breadth First Search explores the state space **level by level**. All boards one move away are checked before any board two moves away, so the first time the goal is reached it is reached in the **minimum number of moves**.",
              {
                ol: [
                  "Push the start board into a queue with level 0 and mark it visited.",
                  "Pop the front board. If it equals the goal, print the level and stop.",
                  "Otherwise slide the blank up, down, left and right. Push every new, unvisited board with level + 1.",
                  "Repeat until the queue is empty.",
                ],
              },
            ],
          },
        ],
        time: "O(n!), where n = 9 tiles, since in the worst case every reachable arrangement (9!/2) is visited.",
        space: "O(n!), for the queue and the visited set.",
        ref: "dsa/8-puzzle-problem-using-branch-and-bound",
      },
      {
        slug: "8-puzzle-dfs",
        file: "puzzle_dfs.py",
        title: "8 Puzzle Problem using DFS",
        nav: "8 Puzzle using DFS",
        input: "1 2 3\n0 4 6\n7 5 8\n1 2 3\n4 5 6\n7 8 0",
        approachTitle: "[Naive Approach] Using DFS - O(n!) Time and O(n!) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Depth First Search always follows one move sequence as deep as it can go before backing up. It does find the goal on a solvable board, but the path it finds is usually **very long** (tens of thousands of moves here) because DFS does not look for the shortest one.",
              {
                ol: [
                  "Push the start board onto a stack and mark it visited.",
                  "Pop the top board. If it equals the goal, print its level and stop.",
                  "Otherwise push every unvisited board reachable by one slide of the blank.",
                  "Repeat until the stack is empty.",
                ],
              },
              { note: "Compare the output level below with BFS: both reach the same goal, but DFS takes a far longer route." },
            ],
          },
        ],
        time: "O(n!), every reachable state may be visited.",
        space: "O(n!), for the stack and the visited set.",
        ref: "dsa/8-puzzle-problem-using-branch-and-bound",
      },
      {
        slug: "8-puzzle-dls",
        file: "puzzle_dls.py",
        title: "8 Puzzle Problem using Depth Limited Search",
        nav: "8 Puzzle using DLS",
        input: "1 2 3\n0 4 6\n7 5 8\n1 2 3\n4 5 6\n7 8 0\n5",
        inputNote: "The last line is the depth limit. A limit smaller than the solution depth reports that the goal was not found.",
        approachTitle: "Using Depth Limited Search - O(b^l) Time and O(l) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Depth Limited Search is DFS with a cut-off. Boards deeper than the limit **l** are never expanded, so the search cannot run away down an endless branch.",
              {
                ol: [
                  "Start a recursive DFS from the start board at depth 0.",
                  "If the board equals the goal, report success.",
                  "If the depth equals the limit, return without expanding.",
                  "Otherwise recurse into every unvisited neighbour with depth + 1.",
                ],
              },
              "If the goal lies deeper than the limit, DLS fails even though a solution exists, so the limit must be chosen with care.",
            ],
          },
        ],
        time: "O(b^l), where b ≤ 4 is the branching factor and l is the limit.",
        space: "O(l), for the recursion stack.",
        ref: "artificial-intelligence/depth-limited-search-for-ai",
      },
      {
        slug: "8-puzzle-iddfs",
        file: "puzzle_iddfs.py",
        title: "8 Puzzle Problem using Iterative Deepening DFS",
        nav: "8 Puzzle using IDDFS",
        input: "1 2 3\n0 4 6\n7 5 8\n1 2 3\n4 5 6\n7 8 0",
        approachTitle: "Using IDDFS - O(b^d) Time and O(d) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Iterative Deepening DFS runs Depth Limited Search again and again with limits **0, 1, 2, …** until the goal is found. It combines the small memory of DFS with the shortest-path guarantee of BFS.",
              {
                ol: [
                  "Set the limit to 0.",
                  "Run DLS from the start board with this limit.",
                  "If the goal was found, print the level and stop.",
                  "Otherwise increase the limit by 1 and repeat.",
                ],
              },
              "Shallow levels are explored again in every round, but since most nodes sit at the deepest level the repeated work is small.",
            ],
          },
        ],
        time: "O(b^d), where d is the depth of the shallowest solution.",
        space: "O(d)",
        ref: "dsa/iterative-deepening-searchids-iterative-deepening-depth-first-searchiddfs",
      },
    ],
  },
  {
    id: "graph-search",
    title: "Uninformed Graph Search",
    short: "Graph Search",
    intro: GRAPH_INTRO,
    programs: [
      {
        slug: "graph-bfs",
        file: "graph_bfs.py",
        title: "Breadth First Search (BFS) for a Graph",
        nav: "BFS on a graph",
        input: "A: B C\nB: D E\nC: F G\n\nA\nG",
        inputNote: "The empty line ends the graph. Press Enter on the first line to use the built-in sample tree.",
        figure: { kind: "tree", title: "BFS Traversal", order: ["A", "B", "C", "D", "E", "F", "G"], goal: "G" },
        approachTitle: "Using a Queue - O(V + E) Time and O(V) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "BFS starts at the source and visits every neighbour before moving one level deeper. A **queue** (first in, first out) keeps the nodes waiting to be visited.",
              {
                ol: [
                  "Push the start node into the queue and mark it visited.",
                  "Pop the front node and print it. Stop if it is the goal.",
                  "Push the path to each unvisited child to the back of the queue.",
                  "Repeat while the queue is not empty. The path stored with the goal is the answer.",
                ],
              },
              "Because nodes are visited in order of distance, the path found has the **fewest edges**.",
            ],
          },
        ],
        time: "O(V + E), where V is the number of vertices and E the number of edges.",
        space: "O(V), for the queue and the visited set.",
        ref: "dsa/breadth-first-search-or-bfs-for-a-graph",
      },
      {
        slug: "graph-dfs",
        file: "graph_dfs.py",
        title: "Depth First Search (DFS) for a Graph",
        nav: "DFS on a graph",
        input: "A: B C\nB: D E\nC: F G\n\nA\nG",
        inputNote: "The empty line ends the graph. Press Enter on the first line to use the built-in sample tree.",
        figure: { kind: "tree", title: "DFS Traversal", order: ["A", "B", "D", "E", "C", "F", "G"], goal: "G" },
        approachTitle: "Using a Stack - O(V + E) Time and O(V) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "DFS goes as deep as possible along one branch before backtracking. A **stack** (last in, first out) holds the nodes still to be explored.",
              {
                ol: [
                  "Push the start node onto the stack.",
                  "Pop the top node. If it was already visited skip it, otherwise mark and print it. Stop if it is the goal.",
                  "Push the path to each unvisited child in reverse order, so the first child is explored first.",
                  "Repeat while the stack is not empty.",
                ],
              },
              "DFS uses little memory on deep graphs, but the path it returns is not guaranteed to be the shortest.",
            ],
          },
        ],
        time: "O(V + E)",
        space: "O(V)",
        ref: "dsa/depth-first-search-or-dfs-for-a-graph",
      },
      {
        slug: "graph-dls",
        file: "graph_dls.py",
        title: "Depth Limited Search (DLS) for a Graph",
        nav: "DLS on a graph",
        input: "A: B C\nB: D E\nC: F G\n\nA\nG\n2",
        inputNote: "The last line is the depth limit. Try 1 to see the search stop before reaching G.",
        figure: { kind: "tree", title: "Depth Limited Search (limit = 2)", order: ["A", "B", "D", "E", "C", "F", "G"], goal: "G", limit: 2 },
        approachTitle: "Recursive DFS with a Depth Limit - O(b^l) Time and O(l) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Depth Limited Search is DFS that treats every node at depth **l** as a leaf. It avoids infinite paths, but misses any goal that lies deeper than the limit.",
              {
                ol: [
                  "Call `dls(start, depth = 0)`.",
                  "Visit the node. If it is the goal, return the path.",
                  "If depth equals the limit, return without expanding it.",
                  "Otherwise call `dls(child, depth + 1)` for each child in order.",
                ],
              },
            ],
          },
        ],
        time: "O(b^l), where b is the branching factor and l the depth limit.",
        space: "O(l)",
        ref: "artificial-intelligence/depth-limited-search-for-ai",
      },
      {
        slug: "graph-iddfs",
        file: "graph_iddfs.py",
        title: "Iterative Deepening Search (IDS) or IDDFS",
        nav: "IDDFS on a graph",
        input: "A: B C\nB: D E\nC: F G\n\nA\nG",
        inputNote: "The empty line ends the graph. Press Enter on the first line to use the built-in sample tree.",
        figure: { kind: "tree", title: "Iterative Deepening DFS", order: ["A", "B", "D", "E", "C", "F", "G"], goal: "G", levels: true },
        approachTitle: "Repeated DLS - O(b^d) Time and O(d) Space",
        approach: [
          {
            h: "Approach",
            blocks: [
              "IDDFS calls Depth Limited Search with limit 0, then 1, then 2, and so on, until the goal turns up or the limit reaches the number of nodes. Each round is a complete DFS that stops at the current limit.",
              { ul: ["Limit 0 visits only A.", "Limit 1 visits A B C.", "Limit 2 visits A B D E C F G and finds G."] },
              "Like BFS it finds the shallowest goal, and like DFS it only stores one path at a time.",
            ],
          },
        ],
        time: "O(b^d), where d is the depth of the goal.",
        space: "O(d)",
        ref: "dsa/iterative-deepening-searchids-iterative-deepening-depth-first-searchiddfs",
      },
    ],
  },
  {
    id: "vacuum",
    title: "Vacuum Cleaner Agent",
    short: "Vacuum Cleaner",
    intro: [],
    programs: [
      {
        slug: "vacuum-grid",
        file: "vacuum_grid.py",
        title: "Vacuum Cleaner Agent in AI",
        nav: "Vacuum cleaner, n × m rooms",
        input: "2\n2\n1 0\n1 1\n1\n1",
        inputNote: "For 2 rooms enter 1 row and 2 columns. For 4 rooms enter 2 × 2 or 1 × 4. Rooms use 1 = dirty, 0 = clean.",
        intro: [
          "The vacuum cleaner world is the textbook example of an **intelligent agent**. The environment is a set of rooms, each either clean or dirty. The agent **perceives** its own location and whether that room is dirty, and **acts** by sucking up dirt or moving to a neighbouring room.",
          "The goal is to leave every room clean. The agent below uses a fixed sweep, so it visits every room even when fewer moves would do.",
        ],
        figure: { kind: "vacuum", title: "Vacuum Cleaner World (2 × 2)", grid: [[1, 0], [1, 1]], start: [1, 1] },
        approachTitle: "Snake Sweep over an n × m Grid",
        approach: [
          {
            h: "Agent Program",
            blocks: [
              { table: [["Percept", "Action"], ["Current room is dirty", "SUCK"], ["Current room is clean", "MOVE to the next room in the sweep"]] },
              {
                ol: [
                  "Read the grid size, the dirt in each room and the start position.",
                  "Clean the start room if it is dirty.",
                  "Walk to the corner (0, 0), cleaning every dirty room on the way.",
                  "Sweep the grid row by row in a snake pattern (left to right, then right to left), cleaning as it goes.",
                  "Print the grid after every action and the total number of actions at the end.",
                ],
              },
            ],
          },
          {
            h: "PEAS Description",
            blocks: [
              {
                ul: [
                  "**Performance:** number of rooms cleaned, number of actions taken.",
                  "**Environment:** an n × m grid of rooms.",
                  "**Actuators:** wheels (move UP, DOWN, LEFT, RIGHT) and the suction unit (SUCK).",
                  "**Sensors:** location sensor and dirt sensor.",
                ],
              },
            ],
          },
        ],
        time: "O(n × m), each room is visited a constant number of times.",
        space: "O(n × m), for the grid.",
        ref: "artificial-intelligence/simple-reflex-agents-in-ai",
      },
    ],
  },
  {
    id: "informed",
    title: "A* and Best First Search",
    short: "A* Search",
    intro: WEIGHTED_INTRO,
    programs: [
      {
        slug: "8-puzzle-astar-misplaced",
        file: "puzzle_astar_misplaced.py",
        title: "8 Puzzle Problem using A* (Misplaced Tiles)",
        nav: "8 Puzzle A* (misplaced tiles)",
        input: "2 8 3\n1 6 4\n7 0 5\n1 2 3\n8 0 4\n7 6 5",
        intro: PUZZLE_INTRO,
        figure: ASTAR_FIG,
        approachTitle: "[Expected Approach] Using A* Search - f(n) = g(n) + h(n)",
        approach: [
          {
            h: "Approach",
            blocks: [
              "A* expands the board with the smallest **f(n) = g(n) + h(n)**, where g(n) is the number of moves made so far and h(n) estimates the moves still needed.",
              "Here h(n) is the number of **misplaced tiles**: tiles (not counting the blank) that are not in their goal position. Each misplaced tile needs at least one move, so h never overestimates and A* returns an optimal solution.",
              {
                ol: [
                  "Put the start board in a priority queue with g = 0.",
                  "Pop the board with the lowest f. If it is the goal, print the path.",
                  "Generate the boards reachable by one slide, each with g + 1, and push them with their f value.",
                  "Repeat until the goal is popped.",
                ],
              },
            ],
          },
        ],
        time: "O(b^d) in the worst case, but a good heuristic expands far fewer boards than BFS.",
        space: "O(b^d), for the open list.",
        ref: "dsa/a-search-algorithm",
      },
      {
        slug: "8-puzzle-astar-manhattan",
        file: "puzzle_astar_manhattan.py",
        title: "8 Puzzle Problem using A* (Manhattan Distance)",
        nav: "8 Puzzle A* (Manhattan)",
        input: "2 8 3\n1 6 4\n7 0 5\n1 2 3\n8 0 4\n7 6 5",
        intro: PUZZLE_INTRO,
        figure: ASTAR_FIG,
        approachTitle: "[Expected Approach] Using A* Search with Manhattan Distance",
        approach: [
          {
            h: "Approach",
            blocks: [
              "The search is the same A* as with misplaced tiles. Only the heuristic changes.",
              "The **Manhattan distance** of a tile is |row − goal row| + |col − goal col|, the number of slides it needs if nothing were in its way. h(n) is the sum over all tiles except the blank.",
              "It is still admissible (it never overestimates), and it is always at least as large as the misplaced-tiles count, so it guides the search better and usually expands fewer boards (6 instead of 7 on the sample).",
              { note: "For the sample board, h(start) = 5 and the solution is 5 moves long, so every expanded board lies on the optimal path." },
            ],
          },
        ],
        time: "O(b^d) in the worst case.",
        space: "O(b^d)",
        ref: "dsa/a-search-algorithm",
      },
      {
        slug: "graph-astar",
        file: "graph_astar.py",
        title: "A* Search Algorithm on a Weighted Graph",
        nav: "A* on a weighted graph",
        input: "S A 1\nS B 4\nA B 2\nA C 5\nA D 12\nB C 2\nC D 3\n\nn\nS 7, A 6, B 2, C 1, D 0\nS\nD",
        inputNote: "Press Enter on every line to use the same sample graph.",
        figure: { kind: "weighted", title: "A* Search", path: ["S", "A", "B", "C", "D"] },
        approachTitle: "Using a Priority Queue on f(n) = g(n) + h(n)",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "Put the start node in the open list with g = 0 and f = h(start).",
                  "Remove the node with the smallest f. If it is the goal, the path is optimal (given non-negative edge costs and a heuristic that never overestimates).",
                  "For each neighbour, compute g = g(current) + edge cost and f = g + h(neighbour). Add it if this g is better than any seen before.",
                  "Repeat until the goal is removed or the open list is empty.",
                ],
              },
              "On the sample graph A* finds **S → A → B → C → D** with cost **8**, even though S → B looks closer at first. Greedy best-first search takes that bait and pays 9.",
            ],
          },
        ],
        time: "O(E log V) with a binary heap.",
        space: "O(V)",
        ref: "dsa/a-search-algorithm",
      },
      {
        slug: "8-puzzle-best-first",
        file: "puzzle_best_first.py",
        title: "8 Puzzle Problem using Greedy Best First Search",
        nav: "8 Puzzle Greedy Best First",
        input: "2 8 3\n1 6 4\n7 0 5\n1 2 3\n8 0 4\n7 6 5\n1",
        inputNote: "The last line picks the heuristic: 1 for misplaced tiles, 2 for Manhattan distance.",
        intro: PUZZLE_INTRO,
        figure: { ...ASTAR_FIG, title: "8 Puzzle Problem" },
        approachTitle: "Using Greedy Best First Search - f(n) = h(n)",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Greedy best-first search always expands the board that **looks closest** to the goal, using only h(n). It ignores how many moves were already spent (g).",
              {
                ol: [
                  "Push the start board into a priority queue keyed on h.",
                  "Pop the board with the smallest h. If it is the goal, print the path.",
                  "Push all unvisited neighbours with their h value.",
                  "Repeat until the goal is found.",
                ],
              },
              "It is usually fast, but the path is **not guaranteed to be the shortest**.",
            ],
          },
        ],
        time: "O(b^m), where m is the maximum depth of the search space.",
        space: "O(b^m)",
        ref: "dsa/best-first-search-informed-search",
      },
      {
        slug: "graph-best-first",
        file: "graph_best_first.py",
        title: "Greedy Best First Search on a Graph",
        nav: "Greedy Best First on a graph",
        input: "S A 1\nS B 4\nA B 2\nA C 5\nA D 12\nB C 2\nC D 3\n\nn\nS 7, A 6, B 2, C 1, D 0\nS\nD",
        inputNote: "Press Enter on every line to use the same sample graph.",
        figure: { kind: "weighted", title: "Greedy Best First Search", path: ["S", "B", "C", "D"] },
        approachTitle: "Using a Priority Queue on h(n)",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "Put the start node in the open list.",
                  "Remove the node with the smallest heuristic value h. If it is the goal, stop.",
                  "Add every unvisited neighbour to the open list.",
                  "Repeat until the goal is reached.",
                ],
              },
              "On the sample graph it picks **S → B → C → D** (cost 9) because B has the smallest h. A* finds the cheaper path of cost 8 through A.",
            ],
          },
        ],
        time: "O(E log V)",
        space: "O(V)",
        ref: "dsa/best-first-search-informed-search",
      },
    ],
  },
  {
    id: "hill-climbing",
    title: "Hill Climbing",
    short: "Hill Climbing",
    intro: [],
    programs: [
      {
        slug: "hill-climbing-n-queens",
        file: "hill_climbing_nqueens.py",
        title: "N-Queen Problem using Hill Climbing",
        nav: "Hill Climbing for N-Queens",
        input: "3 1 2 0",
        inputNote: "Value i is the row of the queen in column i, so 4 numbers solve 4-Queens.",
        intro: [
          "The N-Queen problem asks to place N queens on an N×N chessboard so that no two queens attack each other, meaning no two share a row, column or diagonal.",
          "**Hill climbing** is a local search. It starts from one complete arrangement and keeps moving to a better neighbour until no neighbour is better.",
        ],
        figure: { kind: "queens", title: "4 Queens: Final State", queens: [1, 3, 0, 2] },
        approachTitle: "Steepest-Ascent Hill Climbing",
        approach: [
          {
            h: "Approach",
            blocks: [
              "A state places one queen in each column. Its **cost** is the number of pairs of queens attacking each other, and the goal has cost 0.",
              {
                ol: [
                  "Start from the state the user enters.",
                  "Generate every neighbour by swapping the rows of two queens, and compute its cost by counting attacking pairs.",
                  "Move to the neighbour with the lowest cost, if it is lower than the current cost.",
                  "Stop when the cost is 0 (solved) or no neighbour improves it (a local minimum).",
                ],
              },
              { note: "Hill climbing can get stuck on a local minimum or a plateau. Random restarts or simulated annealing are the usual fixes." },
            ],
          },
        ],
        time: "O(N⁴) per step: N(N − 1)/2 neighbours, each scored in O(N²).",
        space: "O(N)",
        ref: "dsa/n-queen-problem-local-search-using-hill-climbing-with-random-neighbour",
      },
    ],
  },
  {
    id: "propositional",
    title: "Propositional Logic",
    short: "Propositional Logic",
    intro: [],
    programs: [
      {
        slug: "pl-entailment",
        file: "pl_entailment_truth_table.py",
        title: "Propositional Logic: Entailment using Truth Table",
        nav: "Entailment (truth table)",
        input: "P=>Q, Q=>R, P\nR",
        intro: [
          "A knowledge base **KB** **entails** a sentence α (written KB ⊨ α) if α is true in **every model** in which KB is true. A model is one assignment of True or False to every symbol.",
          "Model checking tests this directly: list every row of the truth table and look for a row where KB is true but α is false.",
        ],
        figure: { kind: "truth", title: "Truth Table Enumeration" },
        approachTitle: "Truth Table Enumeration - O(2^n) Time",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "Collect every symbol in KB and α (here P, Q and R).",
                  "For each of the 2^n assignments, evaluate KB and α.",
                  "If some row makes KB true and α false, KB does **not** entail α.",
                  "If no such row exists, the entailment holds.",
                ],
              },
              "In the sample, KB = {P ⇒ Q, Q ⇒ R, P} is true only in the row P = Q = R = True, where R is also true. So KB ⊨ R.",
            ],
          },
        ],
        time: "O(2^n), where n is the number of symbols.",
        space: "O(n)",
        ref: "artificial-intelligence/propositional-logic-in-artificial-intelligence",
      },
      {
        slug: "pl-resolution",
        file: "pl_resolution.py",
        title: "Resolution in Propositional Logic",
        nav: "Proof by resolution",
        input: "P=>Q, Q=>R, P\nR",
        inputNote: "Press Enter on both lines to use the same example.",
        intro: [
          "**Resolution** is a single inference rule that is complete for propositional logic. From two clauses that contain a complementary pair of literals, such as (A ∨ B) and (¬B ∨ C), it derives (A ∨ C).",
          "To prove KB ⊨ α, add ¬α to the knowledge base and keep resolving. If the **empty clause** appears, KB ∧ ¬α is a contradiction, so α must follow from KB.",
        ],
        figure: { kind: "resolution", title: "Resolution Proof of R" },
        approachTitle: "Proof by Contradiction",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "Convert every KB sentence to **CNF**. An implication P ⇒ Q becomes ¬P ∨ Q.",
                  "Convert the negated query ¬α to CNF and add its clauses.",
                  "Repeatedly resolve pairs of clauses and add any new resolvent.",
                  "If the empty clause { } is produced, the query is **proved**. If no new clause can be made, it is not entailed.",
                ],
              },
            ],
          },
        ],
        time: "Exponential in the worst case.",
        space: "Exponential in the worst case, for the set of clauses.",
        ref: "artificial-intelligence/resolution-algorithm-in-artificial-intelligence",
      },
    ],
  },
  {
    id: "first-order",
    title: "First Order Logic",
    short: "First Order Logic",
    intro: [],
    programs: [
      {
        slug: "unification",
        file: "fol_unification.py",
        title: "Unification in First Order Logic",
        nav: "Unification",
        input: "Knows(John,x)\nKnows(y,Mother(y))",
        intro: [
          "**Unification** finds a substitution θ that makes two first order expressions identical. It is the step that lets inference rules such as resolution and chaining work with variables.",
          "In this program x, y, z, w, u, v (and X, Y, Z) are variables. Every other name, such as John, is a constant. A substitution such as {x/John} replaces x with John everywhere.",
        ],
        figure: { kind: "unify", title: "Unification" },
        approachTitle: "Unification Algorithm",
        approach: [
          {
            h: "Rules",
            blocks: [
              {
                ol: [
                  "If both terms are identical, they unify with no substitution.",
                  "If one term is a variable that does not occur in the other, bind it to the other term.",
                  "If both are compound terms, the predicate names and argument counts must match. Unify the arguments one by one, applying each new substitution to the rest.",
                  "Otherwise unification **fails**.",
                ],
              },
              "The **occurs check** in rule 2 stops bindings such as x/F(x), which would never end.",
              "In the sample, y/John is found first. Applying it turns Mother(y) into Mother(John), giving the final unifier **{y/John, x/Mother(John)}**.",
            ],
          },
        ],
        time: "O(n²) for this direct version, where n is the size of the expressions.",
        space: "O(n)",
        ref: "artificial-intelligence/first-order-logic-in-artificial-intelligence",
      },
      {
        slug: "fol-cnf-resolution",
        file: "fol_cnf_resolution.py",
        title: "Convert FOL to CNF and Prove by Resolution",
        nav: "FOL to CNF and resolution",
        input: "2\nforall x (Man(x) -> Mortal(x)); Man(Socrates)\nMortal(Socrates)",
        inputNote: "2 picks resolution: then the premises separated by ; and then the goal. Type 1 instead to only convert one sentence to CNF, e.g. `forall x: (Animal(x) -> exists y: Loves(x, y))`.",
        intro: [
          "Resolution in first order logic needs every sentence in **Conjunctive Normal Form (CNF)**: a conjunction of clauses, where each clause is a disjunction of literals, with no quantifiers left.",
        ],
        figure: { kind: "cnf", title: "FOL to CNF" },
        approachTitle: "CNF Conversion and Resolution",
        approach: [
          {
            h: "Steps to Convert to CNF",
            blocks: [
              {
                ol: [
                  "**Eliminate implications:** A → B becomes ¬A ∨ B.",
                  "**Move ¬ inwards:** use De Morgan's laws, ¬∀x P becomes ∃x ¬P and ¬∃x P becomes ∀x ¬P.",
                  "**Standardize variables:** give each quantifier its own variable name.",
                  "**Skolemize:** replace each existential variable with a Skolem function of the universal variables around it, such as y becoming F(x). With no universal around it, use a new constant.",
                  "**Drop universal quantifiers.**",
                  "**Distribute ∨ over ∧** and split the result into clauses.",
                ],
              },
            ],
          },
          {
            h: "Proof by Resolution",
            blocks: [
              "Mode 2 converts every premise and the **negated goal** to clauses, then resolves pairs of clauses, unifying complementary literals. Deriving the empty clause proves the goal, and the program draws the resolution tree.",
            ],
          },
        ],
        time: "Exponential in the worst case (distribution can blow up the clause count).",
        space: "Exponential in the worst case.",
        ref: "artificial-intelligence/resolution-algorithm-in-artificial-intelligence",
      },
      {
        slug: "forward-chaining",
        file: "fol_forward_chaining.py",
        title: "Forward Chaining in Rule Based Systems",
        nav: "Forward chaining",
        input: "Facts:\nA\nB\n\nRules:\nA & B -> L\nB & L -> M\nL & M -> P\nP -> Q\n\nGoal:\nQ",
        inputNote: "This program uses text boxes in the notebook: fill Facts, Rules and Goal, then click Run Forward Chaining. It draws the proof graph below the boxes. The boxes in the Output below work the same way: edit them and click Run to run the program in your browser.",
        intro: [
          "**Forward chaining** is data driven. It starts from the known facts and fires every rule whose premises are all satisfied, adding the conclusion as a new fact, until the goal is derived or nothing new can be added.",
        ],
        figure: { kind: "forward", title: "Forward Chaining" },
        approachTitle: "Data Driven Inference",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "Start with the set of known facts.",
                  "Find a rule whose premises all unify with known facts.",
                  "Add its conclusion (with the substitution applied) as a new fact.",
                  "Repeat until a full pass adds nothing new, then report whether the goal was derived and draw the proof graph.",
                ],
              },
              "In the sample, A and B give L, then B and L give M, L and M give P, and P gives the goal Q.",
            ],
          },
        ],
        time: "O(r × f) per pass, for r rules and f facts.",
        space: "O(f)",
        ref: "artificial-intelligence/forward-chaining-and-backward-chaining-inference-in-rule-based-systems",
      },
      {
        slug: "backward-chaining",
        file: "fol_backward_chaining.py",
        title: "Backward Chaining in Rule Based Systems",
        nav: "Backward chaining",
        input:
          "Facts:\nAmerican(Robert)\nEnemy(A, America)\nOwns(A, T1)\nMissile(T1)\n\nRules:\nMissile(x) -> Weapon(x)\nMissile(x) & Owns(A, x) -> Sells(Robert, x, A)\nEnemy(x, America) -> Hostile(x)\nAmerican(p) & Weapon(q) & Sells(p, q, r) & Hostile(r) -> Criminal(p)\n\nGoal:\nCriminal(Robert)",
        inputNote: "Same text boxes as forward chaining: one fact per line, one rule per line (`premise & premise -> conclusion`), and a goal. Words starting with a lowercase letter are variables. The boxes in the Output below work too: edit them and click Run.",
        intro: [
          "**Backward chaining** is goal driven. It starts from the query and works backwards: to prove a goal, find a rule that concludes it and prove each of that rule's premises in turn, down to known facts.",
          "The classic example: *it is a crime for an American to sell weapons to hostile nations. Country A, an enemy of America, has missiles, and all of them were sold to it by Robert, who is American.* Is Robert a criminal?",
        ],
        figure: { kind: "backward", title: "Backward Chaining Proof Tree" },
        approachTitle: "Goal Driven Inference",
        approach: [
          {
            h: "Approach",
            blocks: [
              "The program is the forward chaining program turned around. Parsing, the input boxes and the graph style are the same. What changes is the search:",
              {
                ol: [
                  "Start from the goal. If it unifies with a known fact, it is proved.",
                  "Otherwise, take each rule, rename its variables so they are fresh (`x` becomes `x_1`), and **unify** its conclusion with the goal. Unlike forward chaining's `match`, both sides may contain variables.",
                  "Prove the rule's premises left to right, carrying the substitution forward. If a premise fails, backtrack and try the next fact or rule.",
                  "A goal already on the current path is skipped, so recursive rules cannot loop forever.",
                  "When the goal is proved, draw the proof tree: the goal on top, AND arcs joining the premises of each rule, and known facts (underlined) at the leaves.",
                ],
              },
              "Criminal(Robert) needs American(Robert), Weapon(T1), Sells(Robert, T1, A) and Hostile(A). Each is either a fact or follows from one more rule.",
            ],
          },
        ],
        time: "Exponential in the worst case, since every rule can be tried for every subgoal (depth first with backtracking).",
        space: "O(d), the depth of the proof, plus the proof tree that is drawn.",
        ref: "artificial-intelligence/forward-chaining-and-backward-chaining-inference-in-rule-based-systems",
      },
    ],
  },
  {
    id: "game-search",
    title: "Minimax and Alpha-Beta Pruning",
    short: "Minimax",
    intro: [
      "In a two player game, **MAX** tries to maximise the score and **MIN** tries to minimise it. The game tree is searched to a fixed depth, the leaves get a score, and values are backed up: a MAX node takes the largest child value and a MIN node the smallest.",
    ],
    programs: [
      {
        slug: "alpha-beta",
        file: "alpha_beta.py",
        title: "Minimax Algorithm: Alpha-Beta Pruning",
        nav: "Alpha-Beta pruning",
        input: "2\n3 3\n3 12 8 2 4 6 14 5 2\nMAX",
        inputNote: "The first line picks the input format (2 = branching factor + leaves). A slider then steps through the search: drag the Step slider in the Output below.",
        figure: { kind: "game", title: "Alpha-Beta Pruning", pruned: [4, 5] },
        approachTitle: "Minimax with Alpha-Beta Pruning",
        approach: [
          {
            h: "Approach",
            blocks: [
              "Alpha-beta pruning returns the **same value as minimax** but skips branches that cannot change the decision.",
              {
                ul: [
                  "**Alpha** is the best value MAX can already guarantee on the path to the root.",
                  "**Beta** is the best value MIN can already guarantee.",
                ],
              },
              {
                ol: [
                  "Start at the root with α = −∞ and β = +∞.",
                  "At a MAX node, update α = max(α, child value). At a MIN node, update β = min(β, child value).",
                  "As soon as a MIN node's value drops to α or below (or a MAX node's value reaches β or above), stop looking at its remaining children. They are pruned.",
                ],
              },
              "In the sample, the first MIN node gives 3, so α = 3 at the root. The second MIN node sees 2 first. Its value can only go down from 2, which is already ≤ α = 3, so its other leaves (4 and 6) are pruned.",
            ],
          },
        ],
        time: "O(b^(d/2)) with perfect move ordering, O(b^d) in the worst case.",
        space: "O(d)",
        ref: "dsa/minimax-algorithm-in-game-theory-set-4-alpha-beta-pruning",
      },
      {
        slug: "minimax",
        file: "minimax.py",
        title: "Minimax Algorithm in Game Theory",
        nav: "Minimax (no pruning)",
        input: "1\n3 3\n3 12 8 2 4 6 14 5 2\nMAX",
        inputNote: "Press Enter on every line to use this same tree.",
        figure: { kind: "game", title: "Minimax" },
        approachTitle: "Recursive Minimax",
        approach: [
          {
            h: "Approach",
            blocks: [
              {
                ol: [
                  "If the node is a leaf, return its value.",
                  "If it is a MAX node, return the maximum of minimax(child) over all children.",
                  "If it is a MIN node, return the minimum of minimax(child) over all children.",
                ],
              },
              "In the sample, the MIN nodes take min(3, 12, 8) = 3, min(2, 4, 6) = 2 and min(14, 5, 2) = 2, and the root takes max(3, 2, 2) = **3**. Every one of the 9 leaves is evaluated.",
            ],
          },
        ],
        time: "O(b^d), for branching factor b and depth d.",
        space: "O(d)",
        ref: "dsa/minimax-algorithm-in-game-theory-set-1-introduction",
      },
    ],
  },
];

export const allPrograms = groups.flatMap((g) => g.programs.map((p) => ({ ...p, group: g })));
export type ProgramWithGroup = (typeof allPrograms)[number];
