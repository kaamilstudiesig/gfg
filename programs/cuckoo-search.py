# Cuckoo Search: minimize the sphere function f(x) = x1^2 + x2^2 + ... + xd^2
# The true minimum is 0 at x = (0, 0, ..., 0).
import math
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


LOW, HIGH = -5.0, 5.0


def f(x):
    return sum(v * v for v in x)


def levy_step(beta=1.5):
    """One Levy-flight step (Mantegna's method): mostly small, sometimes very long."""
    sigma = (math.gamma(1 + beta) * math.sin(math.pi * beta / 2)
             / (math.gamma((1 + beta) / 2) * beta * 2 ** ((beta - 1) / 2))) ** (1 / beta)
    u = random.gauss(0, sigma)
    v = random.gauss(0, 1)
    return u / abs(v) ** (1 / beta)


def clip(x):
    return [min(max(v, LOW), HIGH) for v in x]


def main():
    vals = read_inputs()
    n, dim, iterations = int(vals[0]), int(vals[1]), int(vals[2])
    pa, alpha = float(vals[3]), float(vals[4])
    if n < 1 or dim < 1 or iterations < 1 or not 0 <= pa <= 1:
        sys.exit("Use at least 1 nest, 1 dimension, 1 iteration and 0 <= pa <= 1.")

    nests = [[random.uniform(LOW, HIGH) for _ in range(dim)] for _ in range(n)]
    best = min(nests, key=f)

    for t in range(1, iterations + 1):
        # 1. each cuckoo lays an egg by a Levy flight and drops it in a random nest
        for i in range(n):
            new = clip([x + alpha * levy_step() * (x - b) for x, b in zip(nests[i], best)])
            j = random.randrange(n)
            if f(new) < f(nests[j]):
                nests[j] = new
        # 2. a fraction pa of the worst nests are found by the host bird and rebuilt
        nests.sort(key=f)
        best = min(nests[0], best, key=f)
        fraction, whole = math.modf(pa * n)
        abandon = min(n - 1, int(whole) + (random.random() < fraction))  # the best nest always survives
        for k in range(abandon):
            nests[-1 - k] = [random.uniform(LOW, HIGH) for _ in range(dim)]
        # 3. keep the best nest
        best = min(nests + [best], key=f)
        if t == 1 or t % 20 == 0:
            print(f"Iteration {t:3d}: best f(x) = {f(best):.3e}")

    print()
    print("Best nest x* =", ", ".join(f"{v:.2e}" for v in best))
    print(f"f(x*) = {f(best):.3e}")


main()
