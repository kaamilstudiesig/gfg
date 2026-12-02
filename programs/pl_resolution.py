# Propositional Logic: prove a query from a KB using Resolution (proof by refutation)
# Run in one Google Colab cell. Enter the KB sentences and the query, or press Enter for the sample.
#
# Operators:  ~ not    & and    | or    => implies    <=> if and only if    ( ) brackets
# Method: convert KB and NOT(query) to CNF clauses, then keep resolving pairs of clauses.
# If the empty clause { } appears, KB + ~query is a contradiction, so the KB proves the query.
import re

def parse(s):
    tokens = re.findall(r"<=>|=>|\w+|[~&|()]", s)
    pos = [0]
    def peek():
        return tokens[pos[0]] if pos[0] < len(tokens) else None
    def eat():
        pos[0] += 1
        return tokens[pos[0] - 1] if pos[0] - 1 < len(tokens) else None

    def iff():
        left = imp()
        while peek() == "<=>":
            eat(); left = ("iff", left, imp())
        return left
    def imp():
        left = or_()
        if peek() == "=>":
            eat(); return ("implies", left, imp())
        return left
    def or_():
        left = and_()
        while peek() == "|":
            eat(); left = ("or", left, and_())
        return left
    def and_():
        left = not_()
        while peek() == "&":
            eat(); left = ("and", left, not_())
        return left
    def not_():
        tok = eat()
        if tok == "~":
            return ("not", not_())
        if tok == "(":
            e = iff()
            if eat() != ")":
                raise ValueError("Missing )")
            return e
        if tok is None or not re.fullmatch(r"\w+", tok):
            raise ValueError(f"Unexpected token: {tok}")
        return tok

    e = iff()
    if peek() is not None:
        raise ValueError(f"Unexpected token: {peek()}")
    return e

# ---------- CNF conversion ----------
def eliminate(s):
    """Remove <=> and =>."""
    if isinstance(s, str):
        return s
    op = s[0]
    if op == "not":
        return ("not", eliminate(s[1]))
    a, b = eliminate(s[1]), eliminate(s[2])
    if op == "implies":
        return ("or", ("not", a), b)
    if op == "iff":
        return ("and", ("or", ("not", a), b), ("or", ("not", b), a))
    return (op, a, b)

def push_not(s, neg=False):
    """Move ~ inwards (De Morgan) until it sits only on symbols."""
    if isinstance(s, str):
        return ("not", s) if neg else s
    op = s[0]
    if op == "not":
        return push_not(s[1], not neg)
    if neg:
        op = "or" if op == "and" else "and"
    return (op, push_not(s[1], neg), push_not(s[2], neg))

def clauses(s):
    """Distribute | over & and return a list of clauses (each clause = frozenset of literals)."""
    if isinstance(s, str):
        return [frozenset([s])]
    if s[0] == "not":
        return [frozenset(["~" + s[1]])]
    if s[0] == "and":
        return clauses(s[1]) + clauses(s[2])
    return [a | b for a in clauses(s[1]) for b in clauses(s[2])]

def to_clauses(sentence):
    return [c for c in clauses(push_not(eliminate(sentence))) if not is_tautology(c)]

def negate(lit):
    return lit[1:] if lit.startswith("~") else "~" + lit

def is_tautology(c):
    return any(negate(l) in c for l in c)

def show(c):
    return "{ }" if not c else " | ".join(sorted(c, key=lambda l: (l.lstrip("~"), l)))

# ---------- Resolution ----------
def resolve(c1, c2):
    out = []
    for lit in c1:
        if negate(lit) in c2:
            r = (c1 - {lit}) | (c2 - {negate(lit)})
            if not is_tautology(r):
                out.append(r)
    return out

def pl_resolution(kb_clauses, goal_clauses):
    all_clauses = []          # list of (clause, parent1, parent2)
    index = {}
    for c in kb_clauses + goal_clauses:
        if c not in index:
            index[c] = len(all_clauses)
            all_clauses.append((c, None, None))

    print("Clauses:")
    for i, (c, _, _) in enumerate(all_clauses, 1):
        tag = "   <- from negated query" if c in goal_clauses else ""
        print(f"  {i}. {show(c)}{tag}")

    checked = set()
    while True:
        new = []
        n = len(all_clauses)
        for i in range(n):
            for j in range(i + 1, n):
                if (i, j) in checked:
                    continue
                checked.add((i, j))
                for r in resolve(all_clauses[i][0], all_clauses[j][0]):
                    if r not in index:
                        index[r] = len(all_clauses)
                        all_clauses.append((r, i, j))
                        new.append(r)
                        if not r:
                            return all_clauses
        if not new:
            return None

def print_proof(all_clauses):
    used = []
    def visit(k):
        if k in used:
            return
        _, a, b = all_clauses[k]
        if a is not None:
            visit(a); visit(b)
        used.append(k)
    visit(len(all_clauses) - 1)
    print("\nResolution steps:")
    label = {}
    originals = sum(1 for c, a, b in all_clauses if a is None)
    nxt = originals
    for k in used:
        c, a, b = all_clauses[k]
        if a is None:
            label[k] = k + 1
        else:
            nxt += 1
            label[k] = nxt
            print(f"  {nxt}. {show(c):<15} resolve {label[a]} [{show(all_clauses[a][0])}] with {label[b]} [{show(all_clauses[b][0])}]")

kb_text = input("KB sentences, comma separated (Enter = P=>Q, Q=>R, P): ").strip() or "P=>Q, Q=>R, P"
query_text = input("Query to prove (Enter = R): ").strip() or "R"

kb_clauses = []
for s in kb_text.split(","):
    if s.strip():
        for c in to_clauses(parse(s)):
            if c not in kb_clauses:
                kb_clauses.append(c)
goal_clauses = to_clauses(("not", parse(query_text)))

print(f"\nNegated query: ~({query_text})\n")
result = pl_resolution(kb_clauses, goal_clauses)
if result:
    print_proof(result)
    print(f"\nEmpty clause {{ }} derived, so KB |- {query_text}  (query PROVED).")
else:
    print(f"\nNo new clauses can be made and no empty clause was found, so the KB does NOT prove {query_text}.")
