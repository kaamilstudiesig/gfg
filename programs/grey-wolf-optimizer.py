# Grey Wolf Optimizer: minimize the sphere function f(x) = x1^2 + ... + xd^2
# Alpha, beta and delta are the three best wolves; the rest move toward them.
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


LOW, HIGH = -10.0, 10.0


def f(x):
    return sum(v * v for v in x)


def main():
    vals = read_inputs()
    n, dim, max_iter = int(vals[0]), int(vals[1]), int(vals[2])

    if n < 3 or dim < 1 or max_iter < 1:
        sys.exit("Use at least 3 wolves (alpha, beta, delta), 1 dimension and 1 iteration.")

    wolves = [[random.uniform(LOW, HIGH) for _ in range(dim)] for _ in range(n)]
    best = min(wolves, key=f)[:]

    for t in range(max_iter):
        wolves.sort(key=f)
        alpha, beta, delta = wolves[0][:], wolves[1][:], wolves[2][:]
        a = 2 - 2 * t / max_iter  # falls from 2 to 0: exploration -> exploitation

        for w in wolves:
            for d in range(dim):
                x_new = 0.0
                for leader in (alpha, beta, delta):
                    A = 2 * a * random.random() - a
                    C = 2 * random.random()
                    D = abs(C * leader[d] - w[d])
                    x_new += leader[d] - A * D
                w[d] = min(max(x_new / 3, LOW), HIGH)  # average of X1, X2, X3

        best = min([best] + wolves, key=f)[:]  # never lose the best position found
        if t == 0 or (t + 1) % 10 == 0:
            print(f"Iteration {t + 1:2d}: alpha f(x) = {f(best):.3e}")

    print()
    print("Alpha wolf x* =", [round(v, 6) for v in best])
    print(f"f(x*) = {f(best):.3e}")


main()
