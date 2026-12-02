%pip -q install ipywidgets matplotlib

import math
import ipywidgets as widgets
from IPython.display import display
import matplotlib.pyplot as plt
from matplotlib.patches import Arc

%matplotlib inline


# ---------- PARSING ----------

def parse_atom(s):
    s = s.strip()
    if "(" not in s:
        return s, ()
    predicate, args = s.split("(", 1)
    if not args.endswith(")"):
        raise ValueError("Invalid predicate: " + s)
    args = args[:-1].strip()
    if not args:
        return predicate.strip(), ()
    return predicate.strip(), tuple(x.strip() for x in args.split(","))


def parse_rule(s):
    if "->" not in s:
        raise ValueError("Rule must contain ->")
    left, right = s.split("->", 1)
    premises = [parse_atom(x.strip()) for x in left.split("&")]
    return premises, parse_atom(right.strip())


def is_variable(x):
    return bool(x) and x[0].islower()


def format_atom(atom):
    predicate, args = atom
    return predicate if not args else predicate + "(" + ", ".join(args) + ")"


# ---------- UNIFICATION ----------
# Forward chaining only matched a rule pattern against a ground fact.
# Backward chaining unifies a goal with a rule conclusion, so both sides may hold variables.

def walk(x, substitution):
    while is_variable(x) and x in substitution:
        x = substitution[x]
    return x


def unify(a, b, substitution):
    if a[0] != b[0] or len(a[1]) != len(b[1]):
        return None
    substitution = substitution.copy()
    for x, y in zip(a[1], b[1]):
        x, y = walk(x, substitution), walk(y, substitution)
        if x == y:
            continue
        if is_variable(x):
            substitution[x] = y
        elif is_variable(y):
            substitution[y] = x
        else:
            return None
    return substitution


def apply_substitution(atom, substitution):
    predicate, args = atom
    return predicate, tuple(walk(x, substitution) for x in args)


def rename(rule, n):
    # Give the rule's variables fresh names (x -> x_1) so they never clash with the goal's.
    premises, conclusion = rule
    fresh = lambda atom: (atom[0], tuple(f"{x}_{n}" if is_variable(x) else x for x in atom[1]))
    return [fresh(p) for p in premises], fresh(conclusion)


# ---------- BACKWARD CHAINING ----------

def backward_chaining(facts, rules, goal):
    goal = parse_atom(goal)
    counter = [0]

    print("Initial Facts:")
    for fact in sorted(facts, key=format_atom):
        print(" •", format_atom(fact))
    print("\nGoal:", format_atom(goal))
    print("\nProof Search:")

    def prove(g, substitution, depth, path):
        # Yields (substitution, proof tree) for every way of proving g.
        g = apply_substitution(g, substitution)
        indent = "  " * depth
        print(f"{indent}? {format_atom(g)}")
        if format_atom(g) in path:
            print(f"{indent}  ✗ loop, skip")
            return

        for fact in facts:
            result = unify(g, fact, substitution)
            if result is not None:
                print(f"{indent}  ✓ known fact")
                yield result, {"atom": fact, "children": [], "fact": True}

        for rule_index, rule in enumerate(rules):
            counter[0] += 1
            premises, conclusion = rename(rule, counter[0])
            result = unify(g, conclusion, substitution)
            if result is None:
                continue
            print(f"{indent}  using rule {rule_index + 1}: "
                  + " & ".join(format_atom(p) for p in rules[rule_index][0])
                  + " -> " + format_atom(rules[rule_index][1]))
            for final, children in prove_all(premises, result, depth + 1, path | {format_atom(g)}):
                atom = apply_substitution(g, final)
                print(f"{indent}  ✓ {format_atom(atom)}")
                yield final, {"atom": atom, "children": children, "fact": False}

    def prove_all(goals, substitution, depth, path):
        # Prove every premise left to right, carrying the substitution forward.
        if not goals:
            yield substitution, []
            return
        for s1, first in prove(goals[0], substitution, depth, path):
            for s2, rest in prove_all(goals[1:], s1, depth, path):
                yield s2, [first] + rest

    proof = next(prove(goal, {}, 0, frozenset()), None)

    print()
    if proof is None:
        print("✗ GOAL NOT PROVED")
        return False
    print("✓ GOAL PROVED")
    draw_graph(proof[1], goal)
    return True


# ---------- SLIDE-STYLE AND GRAPH ----------

def draw_graph(tree, goal):
    Y_GAP = 2.4

    # --- positions: leaves left to right, each parent centred over its children ---
    nodes, coords = [], {}
    next_x = [0.0]

    def depth_of(t):
        return 1 + max((depth_of(c) for c in t["children"]), default=0)

    max_depth = depth_of(tree) - 1

    def place(t, d):
        nodes.append(t)
        for c in t["children"]:
            place(c, d + 1)
        width = 0.16 * len(format_atom(t["atom"])) + 0.8
        if t["children"]:
            xs = [coords[id(c)][0] for c in t["children"]]
            x = sum(xs) / len(xs)
        else:
            x = next_x[0] + width / 2
        next_x[0] = max(next_x[0], x + width / 2)
        coords[id(t)] = (x, (max_depth - d) * Y_GAP)

    place(tree, 0)

    xs = [c[0] for c in coords.values()]
    ys = [c[1] for c in coords.values()]
    width = max(6, (max(xs) - min(xs)) * 0.9 + 3)
    height = max(5, (max(ys) - min(ys)) * 0.9 + 2.5)

    fig, ax = plt.subplots(figsize=(width, height))
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_xlim(min(xs) - 1.5, max(xs) + 1.5)
    ax.set_ylim(min(ys) - 1.0, max(ys) + 1.0)

    ARROW = dict(arrowstyle="-|>", color="black", lw=2, mutation_scale=18,
                 shrinkA=0, shrinkB=0)

    for t in nodes:
        if not t["children"]:
            continue
        cx, cy = coords[id(t)]
        top = (cx, cy - 0.35)  # just below the goal label

        if len(t["children"]) == 1:
            px, py = coords[id(t["children"][0])]
            ax.annotate("", xy=top, xytext=(px, py + 0.35), arrowprops=ARROW)
            continue

        jx, jy = cx, cy - 1.0  # AND junction point
        for c in t["children"]:
            px, py = coords[id(c)]
            ax.plot([px, jx], [py + 0.35, jy], color="black", lw=2,
                    solid_capstyle="round")

        # arc across the incoming lines
        angles = []
        for c in t["children"]:
            px, py = coords[id(c)]
            a = math.degrees(math.atan2(py + 0.35 - jy, px - jx)) % 360
            angles.append(a)
        ax.add_patch(Arc((jx, jy), 0.9, 0.9, theta1=min(angles),
                         theta2=max(angles), color="black", lw=1.6))

        ax.plot(jx, jy, "o", color="black", ms=7, zorder=5)
        ax.annotate("", xy=top, xytext=(jx, jy), arrowprops=ARROW)

    for t in nodes:
        x, y = coords[id(t)]
        is_goal = t is tree
        bbox = dict(boxstyle="round,pad=0.35", fc="#FFF176", ec="none") \
            if is_goal else dict(boxstyle="square,pad=0.15", fc="white", ec="none")
        label = format_atom(t["atom"])
        ax.text(x, y, label, ha="center", va="center",
                fontsize=14, style="italic", family="serif", bbox=bbox, zorder=6)
        if t["fact"]:
            # known facts are the leaves where the backward search stops
            ax.plot([x - 0.075 * len(label), x + 0.075 * len(label)], [y - 0.3, y - 0.3],
                    color="#2e7d32", lw=2, zorder=6)
        else:
            ax.text(x + 0.08 * len(label) + 0.15, y + 0.12, "✓", color="red", fontsize=16,
                    weight="bold", zorder=7)

    ax.set_title("Backward Chaining Approach", fontsize=18, weight="bold",
                 color="#172033", pad=12)
    plt.tight_layout()
    plt.show()


# ---------- USER INPUT WIDGETS ----------

facts_box = widgets.Textarea(
    description="Facts:",
    placeholder="American(Robert)\nEnemy(A, America)\nOwns(A, T1)\nMissile(T1)",
    layout=widgets.Layout(width="750px", height="150px"),
)

rules_box = widgets.Textarea(
    description="Rules:",
    placeholder="Missile(x) -> Weapon(x)\nMissile(x) & Owns(A, x) -> Sells(Robert, x, A)\nEnemy(x, America) -> Hostile(x)\nAmerican(p) & Weapon(q) & Sells(p, q, r) & Hostile(r) -> Criminal(p)",
    layout=widgets.Layout(width="750px", height="200px"),
)

goal_box = widgets.Text(
    description="Goal:",
    placeholder="Criminal(Robert)",
    layout=widgets.Layout(width="450px"),
)

button = widgets.Button(
    description="Run Backward Chaining",
    button_style="success",
    icon="play",
)

output = widgets.Output()


def run_backward(b):
    with output:
        output.clear_output()
        try:
            facts = [parse_atom(l.strip()) for l in facts_box.value.splitlines() if l.strip()]
            rules = [parse_rule(l.strip()) for l in rules_box.value.splitlines() if l.strip()]
            goal = goal_box.value.strip()

            if not facts:
                print("Please enter at least one fact.")
                return
            if not rules:
                print("Please enter at least one rule.")
                return
            if not goal:
                print("Please enter a goal.")
                return

            backward_chaining(facts, rules, goal)
        except Exception as e:
            print("Input Error:", e)


button.on_click(run_backward)
display(facts_box, rules_box, goal_box, button, output)
