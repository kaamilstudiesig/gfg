// Extra context sent to the laptop with a "//" request, so the AI keeps the program in line with
// what the BIS syllabus (23CS5BSBIS) expects for each lab experiment.
export const aiContext: Record<string, string> = {
  "genetic-algorithm": [
    "Lab 1: Genetic Algorithm for optimization problems.",
    "Steps the program should keep: define the fitness function, set parameters (population size, mutation rate, crossover rate, number of generations), create the initial population, evaluate fitness, select parents by fitness (roulette wheel or tournament), crossover, mutation, iterate, and print the best solution found.",
    "Chromosomes are usually binary strings that decode to the variable being optimized.",
  ].join("\n"),
  "particle-swarm-optimization": [
    "Lab 2: Particle Swarm Optimization for function optimization.",
    "Keep: the function to optimize, parameters (number of particles, inertia weight w, cognitive coefficient c1, social coefficient c2, iterations), random initial positions and velocities, personal best and global best, the update v = w*v + c1*r1*(pbest - x) + c2*r2*(gbest - x), x = x + v, iterate and print the best solution.",
  ].join("\n"),
  "ant-colony-optimization": [
    "Lab 3: Ant Colony Optimization for the Travelling Salesman Problem.",
    "Keep: city coordinates, parameters (number of ants, alpha for pheromone importance, beta for heuristic importance, evaporation rate rho, initial pheromone), tours built city by city with probability proportional to pheromone^alpha * (1/distance)^beta, pheromone evaporation and deposit Q/L, iterate and print the best tour and its length.",
    "The lab sheet's application variations include parcel delivery routes, robot path planning, traffic routing, job scheduling, warehouse picking, network routing, exam timetabling and drone farm surveys.",
  ].join("\n"),
  "cuckoo-search": [
    "Lab 4: Cuckoo Search for optimization.",
    "Keep: the objective function, parameters (number of nests, discovery probability pa, step size, iterations), new solutions by Levy flights, replacing a random nest when the new egg is better, abandoning a fraction pa of the worst nests, keeping the best nest, and printing the best solution.",
    "The lab sheet's application variations include cloud VM task allocation, wireless sensor network energy, EV charger placement, traffic signal timing, renewable energy dispatch, image segmentation thresholds, ML hyperparameter tuning, intrusion-detection feature selection, robot paths, truss design and portfolio optimization.",
  ].join("\n"),
  "grey-wolf-optimizer": [
    "Lab 5: Grey Wolf Optimizer.",
    "Keep: the objective function, parameters (number of wolves, iterations, bounds), the alpha, beta and delta leaders, the coefficient a falling from 2 to 0 as a = 2 - 2t/MaxIter, A = 2*a*r1 - a, C = 2*r2, D = |C*X_leader - X|, the new position as the average of X1, X2 and X3, and printing the best solution.",
  ].join("\n"),
  "parallel-cellular-algorithms": [
    "Lab 6: Parallel Cellular Algorithms and Programs.",
    "Keep: the function to optimize, a grid of cells where each cell holds one solution, a neighbourhood (von Neumann or Moore, wrapping at the edges), an update rule using only neighbour states, a synchronous update (read the old grid, write a new grid), iterate and print the best cell.",
    "The lab sheet's application variations include bank and hospital queue balancing, solar panel placement, library organization, food delivery assignment, smart streetlights, indoor air quality, plant watering, EV charging demand, e-waste collection, disaster relief, drone delivery routes, data centre load balancing, job scheduling, ambulance positioning and water tank distribution.",
  ].join("\n"),
  "gene-expression-algorithms": [
    "Lab 7: Optimization via Gene Expression Algorithms.",
    "Keep: the problem (often fitting a formula to data), parameters (population size, head length, mutation rate, crossover rate, generations), linear chromosomes with a head of functions or terminals and a tail of terminals only (tail length = h(n-1)+1), expression of chromosomes into expression trees, fitness by error such as MAE or RMSE, selection, crossover, mutation that keeps functions out of the tail, iterate and print the best chromosome, its formula and its fitness.",
    "The lab sheet's application variations evolve formulas that predict or classify from data: irrigation need, solar output, water quality, crop yield, air quality, household electricity, student performance, traffic congestion, food freshness, machine faults, EV battery health, rainfall, waste generation, network intrusion and building energy use.",
  ].join("\n"),
};
