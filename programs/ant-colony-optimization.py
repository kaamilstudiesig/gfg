# Ant Colony Optimization for the Travelling Salesman Problem
# Ants build tours city by city, guided by pheromone and distance.
import math
import random
import sys

random.seed(1)


def read_inputs():
    """One value per line. Anything after # is a comment."""
    values = [line.split("#")[0].strip() for line in sys.stdin]
    return [v for v in values if v]


def tour_length(tour, dist):
    return sum(dist[tour[i]][tour[(i + 1) % len(tour)]] for i in range(len(tour)))


def build_tour(n, tau, dist, alpha, beta):
    start = random.randrange(n)
    tour, unvisited = [start], set(range(n)) - {start}
    while unvisited:
        i = tour[-1]
        cities = list(unvisited)
        # P(i -> j) is proportional to tau^alpha * (1/d)^beta
        logs = [alpha * math.log(max(tau[i][j], sys.float_info.min)) - beta * math.log(dist[i][j]) for j in cities]
        peak = max(logs)
        weights = [math.exp(w - peak) for w in logs]
        j = random.choices(cities, weights)[0]
        tour.append(j)
        unvisited.remove(j)
    return tour


def main():
    vals = read_inputs()
    ants, iterations = int(vals[0]), int(vals[1])
    alpha, beta, rho = float(vals[2]), float(vals[3]), float(vals[4])
    cities = [tuple(map(float, line.split())) for line in vals[5:]]
    n = len(cities)
    if ants < 1 or iterations < 1 or n < 2:
        sys.exit("Use at least 1 ant, 1 iteration and 2 cities.")

    dist = [[math.dist(a, b) or 1e-9 for b in cities] for a in cities]
    tau = [[1.0] * n for _ in range(n)]  # initial pheromone tau0 = 1
    best_tour, best_len = None, math.inf

    for it in range(1, iterations + 1):
        tours = [build_tour(n, tau, dist, alpha, beta) for _ in range(ants)]
        # evaporation, then every ant deposits Q / L on the edges it used (Q = 1)
        for i in range(n):
            for j in range(n):
                tau[i][j] *= 1 - rho
        for tour in tours:
            length = tour_length(tour, dist)
            for k in range(n):
                a, b = tour[k], tour[(k + 1) % n]
                tau[a][b] += 1 / length
                tau[b][a] += 1 / length
            if length < best_len:
                best_tour, best_len = tour, length
        if it == 1 or it % 10 == 0:
            print(f"Iteration {it:2d}: best length so far = {best_len:.3f}")

    print()
    print("Best tour:", " -> ".join(str(c) for c in best_tour + best_tour[:1]))
    print(f"Tour length: {best_len:.3f}")


main()
