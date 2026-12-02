# Function to check whether any empty cell is left on the board.
def isMovesLeft(board):
    for i in range(3):
        for j in range(3):
            if board[i][j] == '_':
                return True
    return False

# Function to evaluate the current state of the board.
def evaluate(board):
    # Check all rows for a winning combination.
    for row in range(3):
        if board[row][0] == board[row][1] == board[row][2]:
            if board[row][0] == player:
                return 10
            if board[row][0] == opponent:
                return -10

    # Check all columns for a winning combination.
    for col in range(3):
        if board[0][col] == board[1][col] == board[2][col]:
            if board[0][col] == player:
                return 10
            if board[0][col] == opponent:
                return -10

    # Check the main diagonal.
    if board[0][0] == board[1][1] == board[2][2]:
        if board[0][0] == player:
            return 10
        if board[0][0] == opponent:
            return -10

    # Check the secondary diagonal.
    if board[0][2] == board[1][1] == board[2][0]:
        if board[0][2] == player:
            return 10
        if board[0][2] == opponent:
            return -10

    return 0

# Function to find the optimal score using Minimax with Alpha-Beta Pruning.
def minimax(board, depth, isMax, alpha, beta):
    score = evaluate(board)

    if score == 10:
        return score - depth
    if score == -10:
        return score + depth
    if not isMovesLeft(board):
        return 0

    if isMax:
        best = -1000
        for k in range(9):
            i = k // 3
            j = k % 3
            if board[i][j] == '_':
                board[i][j] = player
                best = max(best, minimax(board, depth + 1, False, alpha, beta))
                board[i][j] = '_'
                alpha = max(alpha, best)
                if beta <= alpha:
                    break
        return best
    else:
        best = 1000
        for k in range(9):
            i = k // 3
            j = k % 3
            if board[i][j] == '_':
                board[i][j] = opponent
                best = min(best, minimax(board, depth + 1, True, alpha, beta))
                board[i][j] = '_'
                beta = min(beta, best)
                if beta <= alpha:
                    break
        return best

# Function to find the best possible move for player 'x'.
def findBestMove(board):
    bestVal = -1000
    row = -1
    col = -1

    for i in range(3):
        for j in range(3):
            if board[i][j] == '_':
                board[i][j] = player
                moveVal = minimax(board, 0, False, -1000, 1000)
                board[i][j] = '_'

                if moveVal > bestVal:
                    row = i
                    col = j
                    bestVal = moveVal

    return [row, col]

player = 'x'
opponent = 'o'

# Main function to take user input and test the implementation.
if __name__ == "__main__":
    board = []
    print("Enter the initial board state row by row (3 characters per row: 'x', 'o', or '_'):")
    
    for i in range(3):
        while True:
            # Accept input with or without spaces (e.g., "x o _" or "xo_")
            raw_input = input(f"Row {i + 1}: ").strip().lower().replace(" ", "")
            if len(raw_input) == 3 and all(c in ['x', 'o', '_'] for c in raw_input):
                board.append(list(raw_input))
                break
            else:
                print("Invalid input. Please enter exactly 3 characters using only 'x', 'o', or '_'.")

    res = findBestMove(board)
    print(f"\nThe optimal move for '{player}' is at row {res[0]}, column {res[1]} -> {res}")
