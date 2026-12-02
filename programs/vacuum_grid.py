class VacuumCleanerAgent:

    def __init__(self, rows, cols, grid, start_pos):
        self.rows = rows
        self.cols = cols
        self.grid = grid
        self.pos = list(start_pos)  # [row, col]
        self.steps = 0
        self.cleaned_count = 0

    def display_grid(self, action=""):
        print(f"\nStep {self.steps} | Action: {action}")
        for r in range(self.rows):
            row_str = ""
            for c in range(self.cols):
                if [r, c] == self.pos:
                    # [V:D] = Vacuum on Dirty tile, [V:C] = Vacuum on Clean tile
                    state = "D" if self.grid[r][c] == 1 else "C"
                    row_str += f" [V:{state}] "
                else:
                    state = "Dirty" if self.grid[r][c] == 1 else "Clean"
                    row_str += f"  {state:5} "
            print(row_str)
        print("-" * (self.cols * 9))

    def clean_current_cell(self):
        r, c = self.pos
        if self.grid[r][c] == 1:
            self.grid[r][c] = 0
            self.cleaned_count += 1
            self.steps += 1
            self.display_grid(action=f"SUCK at ({r}, {c})")

    def step_move(self, dr, dc, direction_name):
        self.pos[0] += dr
        self.pos[1] += dc
        self.steps += 1
        self.display_grid(
            action=f"MOVE {direction_name} to ({self.pos[0]}, {self.pos[1]})"
        )
        self.clean_current_cell()

    def move_to_origin(self):
        # Move step-by-step from custom start position to (0, 0), cleaning along the way
        while self.pos[0] > 0:
            self.step_move(-1, 0, "UP")
        while self.pos[1] > 0:
            self.step_move(0, -1, "LEFT")

    def run(self):
        print(
            f"\nInitial {self.rows}x{self.cols} Room State (Starting at {tuple(self.pos)}):"
        )
        self.display_grid(action="START")

        # 1. Clean the starting cell first
        self.clean_current_cell()

        # 2. Navigate smoothly to (0, 0) if not already there
        if self.pos !=(0,0):
            self.move_to_origin()

        # 3. Perform snake-like sweep across all n x m rooms
        for r in range(self.rows):
            col_range = (
                range(self.cols) if r % 2 == 0 else range(self.cols - 1, -1, -1)
            )

            for c in col_range:
                if [r, c] != self.pos:
                    dr = r - self.pos[0]
                    dc = c - self.pos[1]
                    direction = (
                        "DOWN" if dr == 1 else ("RIGHT" if dc == 1 else "LEFT")
                    )
                    self.step_move(dr, dc, direction)

        print(
            f"\nDone! Cleaned {self.cleaned_count} dirty rooms in {self.steps} total actions."
        )


def get_user_inputs():
    # 1. Get grid dimensions
    while True:
        try:
            n = int(input("Enter number of rows (n): "))
            m = int(input("Enter number of columns (m): "))
            if n <= 0 or m <= 0:
                print("Dimensions must be positive integers. Try again.")
                continue
            break
        except ValueError:
            print("Invalid input. Please enter integers only.")

    # 2. Get initial grid states
    print(f"\nEnter the initial state for each row (0 = Clean, 1 = Dirty).")
    print(f"Separate {m} values with spaces (e.g., {' '.join(['0'] * m)}):")

    grid = []
    for r in range(n):
        while True:
            try:
                row_input = input(f"Row {r}: ").strip().split()
                row = [int(val) for val in row_input]
                if len(row) != m or any(val not in (0, 1) for val in row):
                    print(
                        f"Error: Enter exactly {m} values using only 0 or 1."
                    )
                    continue
                grid.append(row)
                break
            except ValueError:
                print("Error: Invalid characters. Enter only 0s and 1s.")

    # 3. Get initial vacuum cleaner position
    print(
        f"\nEnter initial vacuum cleaner location (0-indexed: row 0 to {n - 1}, col 0 to {m - 1}):"
    )
    while True:
        try:
            start_r = int(input(f"Starting row (0 to {n - 1}): "))
            start_c = int(input(f"Starting column (0 to {m - 1}): "))
            if 0 <= start_r < n and 0 <= start_c < m:
                break
            print(
                f"Out of bounds! Row must be 0..{n - 1} and column must be 0..{m - 1}."
            )
        except ValueError:
            print("Invalid input. Please enter integers only.")

    return n, m, grid, (start_r, start_c)


# --- Execution ---
if __name__ == "__main__":
    n, m, custom_grid, initial_pos = get_user_inputs()
    vacuum = VacuumCleanerAgent(
        rows=n, cols=m, grid=custom_grid, start_pos=initial_pos
    )
    vacuum.run()
