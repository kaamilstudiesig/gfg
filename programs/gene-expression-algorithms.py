# Gene Expression Algorithm: evolve a formula that fits data (symbolic regression)
# Chromosomes are K-expressions read breadth-first into an expression tree.
# Target data comes from y = (a - b) * b + a.
import math
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


FUNCTIONS = {"+": lambda x, y: x + y, "-": lambda x, y: x - y, "*": lambda x, y: x * y}
TERMINALS = ["a", "b"]


def express(chrom):
    """Turn a K-expression into a tree: (symbol, [children]). Unused tail genes are ignored."""
    nodes = [[chrom[0], []]]
    queue, i = [nodes[0]], 1
    while queue:
        node = queue.pop(0)
        if node[0] in FUNCTIONS:
            for _ in range(2):
                child = [chrom[i], []]
                i += 1
                node[1].append(child)
                queue.append(child)
    return nodes[0]


def evaluate(tree, a, b):
    sym, kids = tree
    if sym == "a":
        return a
    if sym == "b":
        return b
    return FUNCTIONS[sym](evaluate(kids[0], a, b), evaluate(kids[1], a, b))


def formula(tree):
    sym, kids = tree
    return sym if not kids else f"({formula(kids[0])} {sym} {formula(kids[1])})"


def rmse(chrom, data):
    tree = express(chrom)
    return math.sqrt(sum((y - evaluate(tree, a, b)) ** 2 for a, b, y in data) / len(data))


def random_chrom(head, tail):
    return [random.choice(list(FUNCTIONS) + TERMINALS) for _ in range(head)] + [random.choice(TERMINALS) for _ in range(tail)]


def mutate(chrom, head, rate):
    out = chrom[:]
    for i in range(len(out)):
        if random.random() < rate:
            # the head may hold functions or terminals; the tail only terminals
            out[i] = random.choice(list(FUNCTIONS) + TERMINALS) if i < head else random.choice(TERMINALS)
    return out


def tournament(pop, data, k=3):
    return min(random.sample(pop, min(k, len(pop))), key=lambda c: rmse(c, data))


def main():
    vals = read_inputs()
    pop_size, head, generations = int(vals[0]), int(vals[1]), int(vals[2])
    crossover_rate, mutation_rate = float(vals[3]), float(vals[4])
    if pop_size < 2 or head < 1 or generations < 1:
        sys.exit("Use a population of at least 2, a head length of at least 1 and 1 generation.")
    tail = head + 1  # t = h(n - 1) + 1 with n = 2 arguments per function

    data = [(a, b, (a - b) * b + a) for a in range(1, 5) for b in range(1, 5)]
    pop = [random_chrom(head, tail) for _ in range(pop_size)]

    for gen in range(1, generations + 1):
        pop.sort(key=lambda c: rmse(c, data))
        best = pop[0]
        if gen == 1 or gen % 10 == 0 or rmse(best, data) == 0:
            print(f"Generation {gen:2d}: best RMSE = {rmse(best, data):.4f}  {''.join(best)}")
        if rmse(best, data) == 0:
            break
        children = [best]  # elitism: the best chromosome always survives
        while len(children) < pop_size:
            p1, p2 = tournament(pop, data), tournament(pop, data)
            if random.random() < crossover_rate:
                point = random.randint(1, head + tail - 1)
                p1 = p1[:point] + p2[point:]
            children.append(mutate(p1, head, mutation_rate))
        pop = children

    best = min(pop, key=lambda c: rmse(c, data))
    print()
    print("Best K-expression:", " ".join(best))
    print("Expressed formula:", formula(express(best)))
    print(f"RMSE = {rmse(best, data):.4f}")


main()
