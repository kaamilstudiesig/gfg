# Depth Limited Search (DLS) on a graph
# Run in one Google Colab cell. Type the graph as adjacency lines (or press Enter for the sample),
# then the start node, goal node and depth limit. DLS is DFS that stops at the depth limit.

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

order = []

def dls(graph, node, goal, limit, path):
    order.append(node)
    print("  " * (len(path) - 1) + f"Visit {node} (depth {len(path) - 1})")
    if node == goal:
        return path
    if limit == 0:
        return None
    for child in graph[node]:
        if child not in path:                     # avoid cycles on the current path
            result = dls(graph, child, goal, limit - 1, path + [child])
            if result:
                return result
    return None

graph = read_graph()
start, goal = read_start_goal(graph)
limit = int(input("Depth limit (Enter = 3): ").strip() or 3)
print()
path = dls(graph, start, goal, limit, [start])
print("\nDLS visit order:", " ".join(order))
if path:
    print(f"Goal found within limit {limit}:", " -> ".join(path))
else:
    print(f"Goal {goal} NOT found within depth limit {limit}.")
