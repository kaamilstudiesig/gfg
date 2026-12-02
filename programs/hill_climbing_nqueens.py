def read_state():
    s = input("Enter state (column i = row of queen, e.g. 3 1 2 0): ").split()
    state = [int(x) for x in s]
    n = len(state)
    if n < 4 or sorted(state) != list(range(n)):
        raise ValueError(f"Enter a permutation of 0..{n-1} (n >= 4)")
    return state

def get_cost(state):
    cost = 0
    n = len(state)
    for i in range(n):
        for j in range(i + 1, n):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                cost += 1
    return cost

def print_board(state):
    n = len(state)
    for r in range(n):
        print(" ".join("Q" if state[c] == r else "." for c in range(n)))

def hill_climbing(current_state):
    n = len(current_state)

    while True:
        current_cost = get_cost(current_state)
        state_str = ", ".join(f"x_{i}={current_state[i]}" for i in range(n))
        print(f"Neighbours of {state_str} (cost is {current_cost})\n")

        if current_cost == 0:
            print("Goal reached! Final Board Matrix:")
            print_board(current_state)
            return

        best_neighbor = None
        best_cost = current_cost

        for i in range(n):
            for j in range(i + 1, n):
                neighbor = list(current_state)
                neighbor[i], neighbor[j] = neighbor[j], neighbor[i]
                neighbor_cost = get_cost(neighbor)

                neighbor_str = ", ".join(f"x_{k}={neighbor[k]}" for k in range(n))

                if neighbor_cost < best_cost:
                    best_cost = neighbor_cost
                    best_neighbor = neighbor
                    print(f" • {neighbor_str} cost is {neighbor_cost}. Choose this neighbour.")
                else:
                    print(f" • {neighbor_str} cost is {neighbor_cost}.")

        print()
        if best_neighbor is None:
            print("Stuck at local minimum. Final Board Matrix:")
            print_board(current_state)
            return

        current_state = best_neighbor

if __name__ == "__main__":
    hill_climbing(read_state())
