# Genetic Algorithm: find the x in 0..31 that maximizes f(x) = x^2
# Each chromosome is a 5-bit binary string, e.g. 11011 = 27.
import random
import sys

random.seed(1)  # same random numbers every run, so the output is repeatable


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


BITS = 5


def decode(chrom):
    return int(chrom, 2)


def fitness(chrom):
    return decode(chrom) ** 2


def random_chromosome():
    return "".join(random.choice("01") for _ in range(BITS))


def roulette(population):
    """Pick one chromosome with probability fitness / total fitness."""
    total = sum(fitness(c) for c in population)
    if total == 0:
        return random.choice(population)
    pick = random.randrange(total)  # fitness values are whole numbers
    running = 0
    for c in population:
        running += fitness(c)
        if pick < running:
            return c
    return population[-1]


def crossover(p1, p2, rate):
    if random.random() < rate:
        point = random.randint(1, BITS - 1)
        return p1[:point] + p2[point:], p2[:point] + p1[point:]
    return p1, p2


def mutate(chrom, rate):
    return "".join(("1" if b == "0" else "0") if random.random() < rate else b for b in chrom)


def main():
    vals = read_inputs()
    pop_size = int(vals[0])
    crossover_rate = float(vals[1])
    mutation_rate = float(vals[2])
    generations = int(vals[3])
    if pop_size < 2 or generations < 1:
        sys.exit("Use a population of at least 2 and at least 1 generation.")

    population = [random_chromosome() for _ in range(pop_size)]
    best = max(population, key=fitness)

    for gen in range(1, generations + 1):
        children = []
        while len(children) < pop_size:
            c1, c2 = crossover(roulette(population), roulette(population), crossover_rate)
            children += [mutate(c1, mutation_rate), mutate(c2, mutation_rate)]
        population = children[:pop_size]
        gen_best = max(population, key=fitness)
        if fitness(gen_best) > fitness(best):
            best = gen_best
        print(f"Generation {gen:2d}: best {gen_best} (x = {decode(gen_best):2d}, f = {fitness(gen_best)})")

    print()
    print(f"Best chromosome: {best}")
    print(f"x = {decode(best)}, f(x) = {fitness(best)}")


main()
