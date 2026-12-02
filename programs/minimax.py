# Minimax search on a game tree (no pruning)
# Run in one Google Colab cell. Enter the game tree, or press Enter for the sample.
# MAX picks the child with the highest value, MIN picks the lowest. Every leaf is evaluated.

import ast

def build_uniform(branching, leaves):
    """branching like [3, 3] and the leaf values left to right -> nested list."""
    needed = 1
    for b in branching:
        needed *= b
    if len(leaves) != needed:
        raise ValueError(f"Branching {branching} needs {needed} leaf values, you gave {len(leaves)}")
    it = iter(leaves)
    def rec(d):
        return next(it) if d == len(branching) else [rec(d + 1) for _ in range(branching[d])]
    return rec(0)

def read_tree():
    print("Game tree input:")
    print("  1) branching factor per level + leaf values   e.g. '3 3' and '3 12 8 2 4 6 14 5 2'")
    print("  2) nested list, uneven trees allowed          e.g. [[3, 12, 8], [2, 4, 6], [14, 5, 2]]")
    choice = input("Choose 1 or 2 (Enter = 1): ").strip() or "1"
    if choice == "2":
        tree = ast.literal_eval(input("Tree: "))
    else:
        br = input("Branching per level (Enter = 3 3): ").split() or ["3", "3"]
        lv = input("Leaf values left to right (Enter = 3 12 8 2 4 6 14 5 2): ").split() \
             or "3 12 8 2 4 6 14 5 2".split()
        tree = build_uniform([int(b) for b in br], [float(x) if "." in x else int(x) for x in lv])
    root = (input("Root player MAX or MIN (Enter = MAX): ").strip().upper() or "MAX") == "MAX"
    return tree, root

def name_nodes(tree):
    """Label internal nodes A, B, C ... in breadth-first order so the trace is easy to follow."""
    names, queue, k = {}, [tree], 0
    while queue:
        node = queue.pop(0)
        if isinstance(node, list):
            names[id(node)] = chr(65 + k) if k < 26 else f"N{k}"
            k += 1
            queue.extend(node)
    return names

def count_leaves(tree):
    return 1 if not isinstance(tree, list) else sum(count_leaves(c) for c in tree)

def fmt(x):
    if x in (float("inf"), float("-inf")):
        return "∞" if x > 0 else "-∞"
    return str(int(x)) if float(x).is_integer() else str(x)

leaves_seen = 0

def minimax(node, is_max, depth, names):
    global leaves_seen
    pad = "   " * depth
    if not isinstance(node, list):
        leaves_seen += 1
        print(f"{pad}leaf {fmt(node)}")
        return node
    who = "MAX" if is_max else "MIN"
    print(f"{pad}{who} node {names[id(node)]}")
    values = [minimax(child, not is_max, depth + 1, names) for child in node]
    best = max(values) if is_max else min(values)
    print(f"{pad}{who} node {names[id(node)]} = {'max' if is_max else 'min'}({', '.join(fmt(v) for v in values)}) = {fmt(best)}")
    return best

def best_path(node, is_max):
    path = []
    while isinstance(node, list):
        vals = [value_of(c, not is_max) for c in node]
        i = vals.index(max(vals) if is_max else min(vals))
        path.append(i)
        node, is_max = node[i], not is_max
    return path, node

def value_of(node, is_max):
    if not isinstance(node, list):
        return node
    vals = [value_of(c, not is_max) for c in node]
    return max(vals) if is_max else min(vals)

tree, root_is_max = read_tree()
names = name_nodes(tree)
print("\nMinimax trace:")
value = minimax(tree, root_is_max, 0, names)
path, leaf = best_path(tree, root_is_max)
print("\nRoot value:", fmt(value))
print("Best move from the root: child", path[0] + 1 if path else "-", "| leaf reached:", fmt(leaf))
print(f"Leaves evaluated: {leaves_seen} of {count_leaves(tree)} (minimax checks every leaf)")
