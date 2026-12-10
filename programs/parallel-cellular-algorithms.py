# Parallel Cellular Algorithm: minimize f(x, y) = (x - 1)^2 + (y + 2)^2
# Each cell on a wrap-around grid holds one solution and learns from its 8 neighbours.
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


LOW, HIGH = -10.0, 10.0


def f(p):
    x, y = p
    return (x - 1) ** 2 + (y + 2) ** 2


def neighbours(grid, r, c):
    """Moore neighbourhood: the 8 surrounding cells, wrapping at the edges."""
    rows, cols = len(grid), len(grid[0])
    spots = {((r + dr) % rows, (c + dc) % cols) for dr in (-1, 0, 1) for dc in (-1, 0, 1)}
    spots.discard((r, c))  # on a thin grid, wrapping can lead back to the cell itself
    return [grid[nr][nc] for nr, nc in sorted(spots)]


def main():
    vals = read_inputs()
    rows, cols, iterations = int(vals[0]), int(vals[1]), int(vals[2])
    alpha, noise = float(vals[3]), float(vals[4])
    if rows < 1 or cols < 1 or iterations < 1:
        sys.exit("Use at least a 1 x 1 grid and 1 iteration.")

    grid = [[(random.uniform(LOW, HIGH), random.uniform(LOW, HIGH)) for _ in range(cols)] for _ in range(rows)]
    best = min((cell for row in grid for cell in row), key=f)

    for t in range(1, iterations + 1):
        new_grid = [row[:] for row in grid]  # read from grid, write to new_grid
        for r in range(rows):
            for c in range(cols):
                cell = grid[r][c]
                leader = min(neighbours(grid, r, c), key=f, default=cell)
                # move part of the way toward the best neighbour, plus a small random change
                cand = tuple(x + alpha * (b - x) + random.gauss(0, noise) for x, b in zip(cell, leader))
                if f(cand) < f(cell):  # keep it only if it is better
                    new_grid[r][c] = cand
        grid = new_grid  # all cells update together
        best = min([best] + [cell for row in grid for cell in row], key=f)
        if t == 1 or t % 10 == 0:
            avg = sum(f(cell) for row in grid for cell in row) / (rows * cols)
            print(f"Iteration {t:2d}: best f = {f(best):.6f}, average f = {avg:.4f}")

    print()
    print(f"Best cell: x = {best[0]:.4f}, y = {best[1]:.4f}")
    print(f"f(x, y) = {f(best):.3e}")


main()
