import heapq

def read_board(name):
    print(f"Enter {name} state (3 rows, space-separated, 0 = blank):")
    b = [list(map(int, input().split())) for _ in range(3)]
    if sorted(sum(b, [])) != list(range(9)):
        raise ValueError("Board must contain digits 0-8 exactly once")
    return tuple(tuple(r) for r in b)

def solvable(a, b):
    def inv(board):
        t = [x for r in board for x in r if x]
        return sum(t[i] > t[j] for i in range(8) for j in range(i + 1, 8))
    return inv(a) % 2 == inv(b) % 2

def misplaced(state, goal):
    count = 0
    for i in range(3):
        for j in range(3):
            if state[i][j] != 0 and state[i][j] != goal[i][j]:
                count += 1
    return count

def manhattan(state, goal):
    # Manhattan distance: sum of |row - goal row| + |col - goal col| for every tile
    pos = {goal[i][j]: (i, j) for i in range(3) for j in range(3)}
    dist = 0
    for i in range(3):
        for j in range(3):
            if state[i][j] != 0:
                gi, gj = pos[state[i][j]]
                dist += abs(i - gi) + abs(j - gj)
    return dist

def find_blank(state):
    for i in range(3):
        for j in range(3):
            if state[i][j] == 0:
                return i, j

def get_neighbors(state):
    neighbors = []
    r, c = find_blank(state)
    moves = [("L", (0, -1)), ("U", (-1, 0)), ("R", (0, 1)), ("D", (1, 0))]

    for move_name, (dr, dc) in moves:
        nr, nc = r + dr, c + dc
        if 0 <= nr < 3 and 0 <= nc < 3:
            new_state = [list(row) for row in state]
            new_state[r][c], new_state[nr][nc] = new_state[nr][nc], new_state[r][c]
            neighbors.append((tuple(tuple(row) for row in new_state), move_name))
    return neighbors

def print_matrix(state):
    for row in state:
        print(" ".join(str(x) if x != 0 else "_" for x in row))

def best_first(initial, goal, get_h):
    pq = []
    heapq.heappush(pq, (get_h(initial, goal), initial, []))
    visited = set()

    while pq:
        h, current, path = heapq.heappop(pq)

        if current in visited:
            continue
        visited.add(current)

        print(f"Expanding Node with h = {h}")
        print_matrix(current)
        print("-" * 15)

        if current == goal:
            print("Goal State Reached!")
            print(f"Total Moves: {len(path)}")
            print(f"Path taken: {' -> '.join(path)}")
            return

        for neighbor, move in get_neighbors(current):
            if neighbor not in visited:
                heapq.heappush(pq, (get_h(neighbor, goal), neighbor, path + [move]))

if __name__ == "__main__":
    initial_state = read_board("start")
    goal_state = read_board("goal")
    if solvable(initial_state, goal_state):
        choice = input("Heuristic (1 = misplaced tiles, 2 = Manhattan distance) : ").strip()
        h = manhattan if choice == "2" else misplaced
        best_first(initial_state, goal_state, h)
    else:
        print("No solution (unsolvable parity)")
