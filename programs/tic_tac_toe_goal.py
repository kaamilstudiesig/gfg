def play(board):
    # 1. Find current player using number of Xs and Os (assuming 'X' goes first)
    x_count = board.count("X")
    o_count = board.count("O")
    
    if x_count <= o_count:
        player, opponent = "X", "O"
    else:
        player, opponent = "O", "X"

    # All 8 possible winning lines (rows, columns, diagonals)
    win_lines = [
        (0, 1, 2), (3, 4, 5), (6, 7, 8),  # Rows
        (0, 3, 6), (1, 4, 7), (2, 5, 8),  # Columns
        (0, 4, 8), (2, 4, 6)              # Diagonals
    ]

    # Helper function to find a winning move for a given mark
    def find_winning_move(mark):
        for a, b, c in win_lines:
            line = [board[a], board[b], board[c]]
            if line.count(mark) == 2 and line.count("") == 1:
                for idx in (a, b, c):
                    if board[idx] == "":
                        return idx
        return None

    # 2. IF current player can win in one move: RETURN winning position
    win_move = find_winning_move(player)
    if win_move is not None:
        return win_move

    # 3. IF opponent can win in one move: RETURN blocking position
    block_move = find_winning_move(opponent)
    if block_move is not None:
        return block_move

    # 4. IF centre is empty: RETURN centre
    if board[4] == "":
        return 4

    # 5. IF any corner is empty: RETURN an empty corner
    for corner in (0, 2, 6, 8):
        if board[corner] == "":
            return corner

    # 6. RETURN any remaining empty position
    for idx in range(9):
        if board[idx] == "":
            return idx

    return None  # Board is full


def get_initial_board():
    print("Enter 9 characters for the board using X, O, and - (or _ / .) for empty spots.")
    print("Example: XX-O-----")
    user_input = input("Press Enter for an empty board: ").strip().upper()

    # Default to empty board if input is blank
    if not user_input:
        return [""] * 9

    # Validate length and characters
    if len(user_input) != 9 or not all(ch in "XO-_." for ch in user_input):
        print("Invalid input. Defaulting to an empty board.")
        return [""] * 9

    # Convert placeholders (-, _, .) into "" for play()
    return [ch if ch in ("X", "O") else "" for ch in user_input]


def print_board(board):
    display = [cell if cell else str(i) for i, cell in enumerate(board)]
    print(f"\n {display[0]} | {display[1]} | {display[2]} ")
    print("---+---+---")
    print(f" {display[3]} | {display[4]} | {display[5]} ")
    print("---+---+---")
    print(f" {display[6]} | {display[7]} | {display[8]} \n")


if __name__ == "__main__":
    board = get_initial_board()
    print_board(board)
    
    next_move = play(board)
    if next_move is not None:
        print(f"Recommended move index: {next_move}")
    else:
        print("No moves left — the board is full.")
