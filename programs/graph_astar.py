# A* Search on a weighted graph
# Run in one Google Colab cell. Type the edges with costs and the heuristic values
# (or press Enter for the sample). A* expands the node with the smallest f(n) = g(n) + h(n).
import heapq

SAMPLE_EDGES = """S A 1
S B 4
A B 2
A C 5
A D 12
B C 2
C D 3"""
SAMPLE_H = "S 7, A 6, B 2, C 1, D 0"

def read_weighted_graph():
    print("Enter edges, one per line:   FROM TO COST   (finish with an empty line)")
    print("Press Enter right away to use the sample graph:")
    print("   " + SAMPLE_EDGES.replace("\n", " | "))
    lines = []
    while True:
        line = input().strip()
        if not line:
            break
        lines.append(line)
    if not lines:
        lines = SAMPLE_EDGES.splitlines()
    directed = input("Directed graph? (y/n, Enter = n): ").strip().lower() == "y"
    graph = {}
    for line in lines:
        a, b, cost = line.replace(",", " ").split()
        graph.setdefault(a, []).append((b, float(cost)))
        graph.setdefault(b, [])
        if not directed:
            graph[b].append((a, float(cost)))
    return graph

def read_heuristic(graph):
    print("\nEnter heuristic values h(n) as   NODE VALUE   pairs separated by commas")
    print(f"(Enter = sample: {SAMPLE_H})")
    text = input("h: ").strip() or SAMPLE_H
    h = {}
    for part in text.split(","):
        node, value = part.split()
        h[node] = float(value)
    missing = [n for n in graph if n not in h]
    if missing:
        raise ValueError(f"Missing heuristic for: {missing}")
    return h

def num(x):
    return int(x) if float(x).is_integer() else x

def a_star(graph, h, start, goal):
    open_list = [(h[start], 0, start, [start])]
    best_g = {start: 0}
    step = 0
    while open_list:
        f, g, node, path = heapq.heappop(open_list)
        if g > best_g.get(node, float("inf")):
            continue
        step += 1
        print(f"Step {step}: expand {node:<4} g = {num(g):<5} h = {num(h[node]):<5} f = {num(f):<5} path = {'-'.join(path)}")
        if node == goal:
            return path, g
        for child, cost in graph[node]:
            g2 = g + cost
            if g2 < best_g.get(child, float("inf")):
                best_g[child] = g2
                heapq.heappush(open_list, (g2 + h[child], g2, child, path + [child]))
        frontier = sorted((num(ff), n) for ff, gg, n, p in open_list if gg <= best_g.get(n, float("inf")))
        print("         open list:", ", ".join(f"{n}(f={ff})" for ff, n in frontier))
    return None, None

graph = read_weighted_graph()
h = read_heuristic(graph)
start = input("Start node (Enter = S): ").strip() or "S"
goal = input("Goal node (Enter = D): ").strip() or "D"
print()
path, cost = a_star(graph, h, start, goal)
if path:
    print("\nOptimal path:", " -> ".join(path))
    print("Total cost:", num(cost))
else:
    print(f"\nNo path from {start} to {goal}.")
