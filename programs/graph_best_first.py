# Greedy Best First Search on a graph
# Run in one Google Colab cell. Type the edges with costs and the heuristic values
# (or press Enter for the sample). Best First Search always expands the node with the smallest h(n).
# It ignores the path cost so far, so the path it finds may not be the cheapest.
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

def best_first(graph, h, start, goal):
    open_list = [(h[start], start, [start], 0)]
    visited = set()
    step = 0
    while open_list:
        hv, node, path, cost = heapq.heappop(open_list)
        if node in visited:
            continue
        visited.add(node)
        step += 1
        print(f"Step {step}: expand {node:<4} h = {num(hv):<5} path = {'-'.join(path)}")
        if node == goal:
            return path, cost
        for child, c in graph[node]:
            if child not in visited:
                heapq.heappush(open_list, (h[child], child, path + [child], cost + c))
        shown = {}
        for x, n, p, cc in sorted(open_list):
            if n not in visited and n not in shown:
                shown[n] = x
        print("         open list:", ", ".join(f"{n}(h={num(x)})" for n, x in shown.items()))
    return None, None

graph = read_weighted_graph()
h = read_heuristic(graph)
start = input("Start node (Enter = S): ").strip() or "S"
goal = input("Goal node (Enter = D): ").strip() or "D"
print()
path, cost = best_first(graph, h, start, goal)
if path:
    print("\nPath found:", " -> ".join(path))
    print("Path cost:", num(cost))
else:
    print(f"\nNo path from {start} to {goal}.")
