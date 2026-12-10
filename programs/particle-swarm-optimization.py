# Particle Swarm Optimization: minimize f(x) = x^2 - 6x + 13 for -10 <= x <= 10
# The true minimum is f(3) = 4.
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


LOW, HIGH = -10.0, 10.0


def f(x):
    return x * x - 6 * x + 13


def main():
    vals = read_inputs()
    n = int(vals[0])
    iterations = int(vals[1])
    w, c1, c2 = float(vals[2]), float(vals[3]), float(vals[4])

    if n < 1 or iterations < 1:
        sys.exit("Use at least 1 particle and 1 iteration.")

    # random positions and velocities; each particle remembers its own best
    x = [random.uniform(LOW, HIGH) for _ in range(n)]
    v = [random.uniform(-1.0, 1.0) for _ in range(n)]
    pbest = x[:]
    gbest = min(x, key=f)

    for t in range(1, iterations + 1):
        for i in range(n):
            r1, r2 = random.random(), random.random()
            v[i] = w * v[i] + c1 * r1 * (pbest[i] - x[i]) + c2 * r2 * (gbest - x[i])
            x[i] = min(max(x[i] + v[i], LOW), HIGH)  # stay inside the search range
            if f(x[i]) < f(pbest[i]):
                pbest[i] = x[i]
                if f(x[i]) < f(gbest):
                    gbest = x[i]
        if t == 1 or t % 5 == 0:
            print(f"Iteration {t:2d}: gbest x = {gbest:.5f}, f(x) = {f(gbest):.6f}")

    print()
    print(f"Best position x = {gbest:.4f}")
    print(f"Minimum value f(x) = {f(gbest):.4f}")


main()
