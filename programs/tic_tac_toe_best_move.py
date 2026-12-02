player = 'x'
opponent = 'o'

# Check if any empty cell is available.
def isMovesLeft(board):
    for i in range(3):
        for j in range(3):
            if board[i][j] == '_':
                return True
    return False

# Evaluate the current board.
def evaluate(board):
    # Check all rows.
    for row in range(3):
        if board[row][0] == board[row][1] and board[row][1] == board[row][2]:
            if board[row][0] == player:
                return 10
            if board[row][0] == opponent:
                return -10

    # Check all columns.
    for col in range(3):
        if board[0][col] == board[1][col] and board[1][col] == board[2][col]:
            if board[0][col] == player:
                return 10
            if board[0][col] == opponent:
                return -10

    # Check the main diagonal.
    if board[0][0] == board[1][1] and board[1][1] == board[2][2]:
        if board[0][0] == player:
            return 10
        if board[0][0] == opponent:
            return -10

    # Check the secondary diagonal.
    if board[0][2] == board[1][1] and board[1][1] == board[2][0]:
        if board[0][2] == player:
            return 10
        if board[0][2] == opponent:
            return -10

    # Return 0 if no player has won.
    return 0

# Find the optimal score using the Minimax algorithm.
def minimax(board, depth, isMax):
    score = evaluate(board)

    # If player wins, prefer a quicker win.
    if score == 10:
        return score - depth

    # If opponent wins, prefer delaying the loss.
    if score == -10:
        return score + depth

    # Return 0 if the game ends in a draw.
    if not isMovesLeft(board):
        return 0

    # If it is the maximizing player's turn.
    if isMax:
        best = -1000
        for i in range(3):
            for j in range(3):
                if board[i][j] == '_':
                    board[i][j] = player
                    best = max(best, minimax(board, depth + 1, False))
                    board[i][j] = '_'
        return best

    # If it is the minimizing player's turn.
    else:
        best = 1000
        for i in range(3):
            for j in range(3):
                if board[i][j] == '_':
                    board[i][j] = opponent
                    best = min(best, minimax(board, depth + 1, True))
                    board[i][j] = '_'
        return best

# Find the best possible move for player 'x'.
def findBestMove(board):
    bestVal = -1000
    row = -1
    col = -1

    for i in range(3):
        for j in range(3):
            if board[i][j] == '_':
                board[i][j] = player
                moveVal = minimax(board, 0, False)
                board[i][j] = '_'

                if moveVal > bestVal:
                    bestVal = moveVal
                    row = i
                    col = j

    return [row, col]

if __name__ == "__main__":
    print("Enter the 3x3 board state row by row (use 'x', 'o', or '_' separated by spaces):")
    board = []
    for i in range(3):
        row = input(f"Row {i + 1}: ").strip().lower().split()
        board.append(row)

    res = findBestMove(board)
    print(f"[{res[0]}, {res[1]}]")
