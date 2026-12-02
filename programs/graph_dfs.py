# Depth First Search (DFS) on a graph
# Run in one Google Colab cell. Type the graph as adjacency lines (or press Enter for the sample),
# then the start and goal nodes. DFS goes as deep as possible along one branch before backtracking.

SAMPLE = """A: B C
B: D E
C: F G
D: H
E: I
F: J
G:
H:
I:
J:"""

def read_graph():
    print("Enter the graph as adjacency lines, one node per line:   A: B C")
    print("(children in the order they should be explored). Finish with an empty line.")
    print("Press Enter right away to use the sample tree:  A->B,C  B->D,E  C->F,G  D->H  E->I  F->J")
    lines = []
    while True:
        line = input().strip()
        if not line:
            break
        lines.append(line)
    if not lines:
        lines = SAMPLE.splitlines()
    graph = {}
    for line in lines:
        node, _, rest = line.partition(":")
        node = node.strip()
        graph.setdefault(node, [])
        for child in rest.replace(",", " ").split():
            graph[node].append(child)
            graph.setdefault(child, [])
    return graph

def read_start_goal(graph, default_start="A", default_goal="J"):
    start = input(f"Start node (Enter = {default_start}): ").strip() or default_start
    goal = input(f"Goal node (Enter = {default_goal}): ").strip() or default_goal
    for n in (start, goal):
        if n not in graph:
            raise ValueError(f"Node {n} is not in the graph")
    return start, goal

def dfs(graph, start, goal):
    stack = [[start]]
    visited = set()
    order = []
    while stack:
        path = stack.pop()
        node = path[-1]
        if node in visited:
            continue
        visited.add(node)
        order.append(node)
        print(f"Visit {node:<4} stack = {[p[-1] for p in stack]}")
        if node == goal:
            return path, order
        for child in reversed(graph[node]):        # reversed so the first child is explored first
            if child not in visited:
                stack.append(path + [child])
    return None, order

graph = read_graph()
start, goal = read_start_goal(graph)
print()
path, order = dfs(graph, start, goal)
print("\nDFS visit order:", " ".join(order))
if path:
    print("Path found:", " -> ".join(path))
else:
    print(f"No path from {start} to {goal}.")
