// Base puzzles used as seeds to randomize new boards
const basePuzzles = {
    easy: [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ],
    medium: [
        [0, 0, 0, 6, 0, 0, 4, 0, 0],
        [7, 0, 0, 0, 0, 3, 6, 0, 0],
        [0, 0, 0, 0, 9, 1, 0, 8, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 5, 0, 1, 8, 0, 0, 0, 3],
        [0, 0, 0, 3, 0, 6, 0, 4, 5],
        [0, 4, 0, 2, 0, 0, 0, 6, 0],
        [9, 0, 3, 0, 0, 0, 0, 0, 0],
        [0, 2, 0, 0, 0, 0, 1, 0, 0]
    ],
    hard: [
        [0, 0, 0, 0, 0, 0, 0, 1, 2],
        [0, 0, 0, 0, 3, 5, 0, 0, 0],
        [0, 0, 0, 6, 0, 0, 0, 7, 0],
        [7, 0, 0, 0, 0, 0, 3, 0, 0],
        [0, 0, 0, 4, 0, 0, 8, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 1, 2, 0, 0, 0, 0],
        [0, 8, 0, 0, 0, 0, 0, 4, 0],
        [0, 5, 0, 0, 0, 0, 6, 0, 0]
    ]
};

let currentBoard = [];
let initialBoard = [];
let selectedCell = null;

const boardContainer = document.getElementById('sudoku-board');
const statusText = document.getElementById('status');
const difficultySelect = document.getElementById('difficulty');

// Function to generate a fresh randomized puzzle from seed
function generateNewPuzzle(diff) {
    let board = basePuzzles[diff].map(row => [...row]);
    
    // 1. Swap digits randomly (e.g., replace all 1s with 7s, 7s with 1s)
    const digitMap = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] !== 0) {
                board[r][c] = digitMap[board[r][c] - 1];
            }
        }
    }

    // 2. Randomly swap rows within 3x3 blocks
    for (let block = 0; block < 3; block++) {
        if (Math.random() > 0.5) {
            let r1 = block * 3 + Math.floor(Math.random() * 3);
            let r2 = block * 3 + Math.floor(Math.random() * 3);
            [board[r1], board[r2]] = [board[r2], board[r1]];
        }
    }

    return board;
}

// Initialize / New Game Handler
function initGame() {
    const diff = difficultySelect.value;
    initialBoard = generateNewPuzzle(diff);
    currentBoard = initialBoard.map(row => [...row]);
    selectedCell = null;
    
    renderBoard();
    statusText.textContent = `Generated new ${diff.toUpperCase()} board!`;
}

function renderBoard() {
    boardContainer.innerHTML = '';
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;

            const val = currentBoard[r][c];
            if (val !== 0) {
                cell.textContent = val;
                if (initialBoard[r][c] !== 0) {
                    cell.classList.add('given');
                } else {
                    cell.classList.add('user-entered');
                }
            }

            cell.addEventListener('click', () => selectCell(r, c));
            boardContainer.appendChild(cell);
        }
    }
}

// Select Cell & Handle Grid Highlights
function selectCell(row, col) {
    selectedCell = { row, col };
    const cells = document.querySelectorAll('.cell');
    const selectedVal = currentBoard[row][col];

    cells.forEach(cell => {
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);
        
        cell.classList.remove('selected', 'highlighted', 'same-number');

        if (r === row && c === col) {
            cell.classList.add('selected');
        } else if (r === row || c === col || (Math.floor(r / 3) === Math.floor(row / 3) && Math.floor(c / 3) === Math.floor(col / 3))) {
            cell.classList.add('highlighted');
        }

        if (selectedVal !== 0 && currentBoard[r][c] === selectedVal) {
            cell.classList.add('same-number');
        }
    });
}

// Handle Inputs via Numpad or Keyboard
function setCellValue(val) {
    if (!selectedCell) return;
    const { row, col } = selectedCell;

    // Don't modify given cells
    if (initialBoard[row][col] !== 0) return;

    currentBoard[row][col] = val;
    renderBoard();
    selectCell(row, col);
    checkLiveErrors();
}

document.querySelectorAll('.num-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.val);
        setCellValue(val);
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '9') setCellValue(parseInt(e.key));
    if (e.key === 'Backspace' || e.key === 'Delete') setCellValue(0);
});

// Real-time Constraint Checking
function checkLiveErrors() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(c => c.classList.remove('error'));

    let hasErrors = false;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = currentBoard[r][c];
            if (val !== 0 && !isConsistent(currentBoard, r, c, val)) {
                hasErrors = true;
                const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
                if (cell) cell.classList.add('error');
            }
        }
    }
    if (hasErrors) statusText.textContent = "Conflicts detected!";
}

// CSP / Backtracking Solver Engine[cite: 1]
function isConsistent(grid, row, col, val) {
    for (let i = 0; i < 9; i++) {
        if (grid[row][i] === val && i !== col) return false;
        if (grid[i][col] === val && i !== row) return false;
    }
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
            if (grid[r][c] === val && (r !== row || c !== col)) return false;
        }
    }
    return true;
}

function solveCSP(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) {
                for (let val = 1; val <= 9; val++) {
                    if (isConsistent(grid, r, c, val)) {
                        grid[r][c] = val;
                        if (solveCSP(grid)) return true;
                        grid[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// Game Action Buttons
document.getElementById('solveBtn').addEventListener('click', () => {
    const boardCopy = currentBoard.map(row => [...row]);
    if (solveCSP(boardCopy)) {
        currentBoard = boardCopy;
        renderBoard();
        statusText.textContent = "Solved instantly using CSP! 🎉";
    } else {
        statusText.textContent = "No valid solution exists for current board.";
    }
});

document.getElementById('checkBtn').addEventListener('click', () => {
    let complete = true;
    let valid = true;

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = currentBoard[r][c];
            if (val === 0) complete = false;
            else if (!isConsistent(currentBoard, r, c, val)) valid = false;
        }
    }

    if (!valid) statusText.textContent = "The board has mistakes! ❌";
    else if (!complete) statusText.textContent = "So far so good! Keep going. 👍";
    else statusText.textContent = "Congratulations! You solved it! 🏆";
});

// "New Game" Button & Difficulty change generates NEW random board
document.getElementById('newGameBtn').addEventListener('click', initGame);
difficultySelect.addEventListener('change', initGame);

// "Reset" Button clears user inputs but keeps current layout
document.getElementById('clearBtn').addEventListener('click', () => {
    currentBoard = initialBoard.map(row => [...row]);
    renderBoard();
    statusText.textContent = "Cleared user inputs!";
});

// Launch game on page load
initGame();