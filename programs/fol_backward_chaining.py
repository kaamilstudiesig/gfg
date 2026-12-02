# First Order Logic: prove a goal using Backward Chaining
# Run in one Google Colab cell. Enter facts, rules and a goal, or press Enter for the sample.
#
# Backward chaining starts from the GOAL and works backwards: to prove a goal it either finds
# a matching fact, or finds a rule whose conclusion unifies with the goal and then tries to
# prove every premise of that rule (depth first, with unification).
import itertools

SAMPLE_FACTS = "American(Robert); Enemy(A, America); Owns(A, T1); Missile(T1)"
SAMPLE_RULES = ("Missile(x) -> Weapon(x); "
                "Missile(x) & Owns(A, x) -> Sells(Robert, x, A); "
                "Enemy(x, America) -> Hostile(x); "
                "American(p) & Weapon(q) & Sells(p, q, r) & Hostile(r) -> Criminal(p)")
SAMPLE_GOAL = "Criminal(Robert)"

def parse_atom(s):
    """'Owns(A, x)' -> ('Owns', ('A', 'x'))      'P' -> ('P', ())"""
    s = s.strip()
    if "(" not in s:
        return s, ()
    pred, args = s.split("(", 1)
    if not args.endswith(")"):
        raise ValueError("Invalid atom: " + s)
    args = args[:-1].strip()
    return pred.strip(), tuple(a.strip() for a in args.split(",")) if args else ()

def parse_rule(s):
    if "->" not in s:
        raise ValueError("A rule must contain ->  : " + s)
    left, right = s.split("->", 1)
    return [parse_atom(p) for p in left.split("&")], parse_atom(right)

def is_var(x):
    return x[:1].islower()

def show(atom):
    pred, args = atom
    return pred if not args else f"{pred}({', '.join(args)})"

def read_kb():
    print("Variables start with a lowercase letter (x, y, p). Constants start with uppercase (Robert, A).")
    print("Press Enter on each line to use the 'Robert is a criminal' example.\n")
    facts = input("Facts, separated by ;  : ").strip() or SAMPLE_FACTS
    rules = input("Rules (P(x) & Q(x) -> R(x)), separated by ;  : ").strip() or SAMPLE_RULES
    goal = input(f"Goal (Enter = {SAMPLE_GOAL}): ").strip() or SAMPLE_GOAL
    facts = [parse_atom(f) for f in facts.split(";") if f.strip()]
    rules = [parse_rule(r) for r in rules.split(";") if r.strip()]
    return facts, rules, parse_atom(goal)

counter = itertools.count(1)

def walk(t, theta):
    while is_var(t) and t in theta:
        t = theta[t]
    return t

def unify(a, b, theta):
    """Unify two atoms (arguments are variables or constants)."""
    if a[0] != b[0] or len(a[1]) != len(b[1]):
        return None
    theta = dict(theta)
    for x, y in zip(a[1], b[1]):
        x, y = walk(x, theta), walk(y, theta)
        if x == y:
            continue
        if is_var(x):
            theta[x] = y
        elif is_var(y):
            theta[y] = x
        else:
            return None
    return theta

def resolve(atom, theta):
    return atom[0], tuple(walk(a, theta) for a in atom[1])

def rename(rule):
    """Give the rule's variables fresh names so they never clash (standardizing apart)."""
    n = next(counter)
    premises, conclusion = rule
    fix = lambda atom: (atom[0], tuple(f"{a}_{n}" if is_var(a) else a for a in atom[1]))
    return [fix(p) for p in premises], fix(conclusion)

def prove_all(goals, theta, depth, seen):
    if not goals:
        yield theta
        return
    for theta2 in prove(goals[0], theta, depth, seen):
        yield from prove_all(goals[1:], theta2, depth, seen)

def prove(goal, theta, depth, seen):
    g = resolve(goal, theta)
    pad = "   " * depth
    print(f"{pad}Goal: {show(g)}")
    if g in seen:                                       # avoid looping on the same goal
        print(f"{pad}  (already trying this goal, skip)")
        return
    for fact in facts:
        t = unify(g, fact, theta)
        if t is not None:
            print(f"{pad}  ✓ matches fact {show(fact)}")
            yield t
    for i, rule in enumerate(rules, 1):
        premises, conclusion = rename(rule)
        t = unify(g, conclusion, theta)
        if t is not None:
            print(f"{pad}  try R{i}: {' & '.join(show(resolve(p, t)) for p in premises)} -> {show(resolve(conclusion, t))}")
            for t2 in prove_all(premises, t, depth + 1, seen | {g}):
                print(f"{pad}  ✓ proved {show(resolve(g, t2))} using R{i}")
                yield t2

facts, rules, goal = read_kb()
print("\nRules:")
for i, (prem, concl) in enumerate(rules, 1):
    print(f"  R{i}: {' & '.join(show(p) for p in prem)} -> {show(concl)}")
print("\nBackward chaining trace:")
answer = next(prove(goal, {}, 0, frozenset()), None)
print()
if answer is None:
    print(f"Goal {show(goal)} NOT proved.")
else:
    print(f"GOAL PROVED: {show(resolve(goal, answer))}")
    query_vars = [a for a in goal[1] if is_var(a)]
    if query_vars:
        print("Answer:", ", ".join(f"{v} = {walk(v, answer)}" for v in query_vars))
