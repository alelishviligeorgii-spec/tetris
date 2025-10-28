// Game constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const LINES_PER_LEVEL = 10;

// Colors for each tetromino
const COLORS = {
    'I': '#00f0f0',
    'O': '#f0f000',
    'T': '#a000f0',
    'S': '#00f000',
    'Z': '#f00000',
    'J': '#0000f0',
    'L': '#f0a000'
};

// Tetromino shapes
const SHAPES = {
    'I': [
        [[0, 0, 0, 0],
         [1, 1, 1, 1],
         [0, 0, 0, 0],
         [0, 0, 0, 0]]
    ],
    'O': [
        [[1, 1],
         [1, 1]]
    ],
    'T': [
        [[0, 1, 0],
         [1, 1, 1],
         [0, 0, 0]],
        [[0, 1, 0],
         [0, 1, 1],
         [0, 1, 0]],
        [[0, 0, 0],
         [1, 1, 1],
         [0, 1, 0]],
        [[0, 1, 0],
         [1, 1, 0],
         [0, 1, 0]]
    ],
    'S': [
        [[0, 1, 1],
         [1, 1, 0],
         [0, 0, 0]],
        [[0, 1, 0],
         [0, 1, 1],
         [0, 0, 1]]
    ],
    'Z': [
        [[1, 1, 0],
         [0, 1, 1],
         [0, 0, 0]],
        [[0, 0, 1],
         [0, 1, 1],
         [0, 1, 0]]
    ],
    'J': [
        [[1, 0, 0],
         [1, 1, 1],
         [0, 0, 0]],
        [[0, 1, 1],
         [0, 1, 0],
         [0, 1, 0]],
        [[0, 0, 0],
         [1, 1, 1],
         [0, 0, 1]],
        [[0, 1, 0],
         [0, 1, 0],
         [1, 1, 0]]
    ],
    'L': [
        [[0, 0, 1],
         [1, 1, 1],
         [0, 0, 0]],
        [[0, 1, 0],
         [0, 1, 0],
         [0, 1, 1]],
        [[0, 0, 0],
         [1, 1, 1],
         [1, 0, 0]],
        [[1, 1, 0],
         [0, 1, 0],
         [0, 1, 0]]
    ]
};

// Game state
let canvas, ctx, nextCanvas, nextCtx;
let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let level = 1;
let lines = 0;
let gameOver = false;
let isPaused = false;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;

// Initialize the game
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    nextCanvas = document.getElementById('nextCanvas');
    nextCtx = nextCanvas.getContext('2d');

    // Initialize empty board
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));

    // Set up event listeners
    document.addEventListener('keydown', handleKeyPress);
    document.getElementById('restartBtn').addEventListener('click', restart);

    // Start the game
    currentPiece = createPiece();
    nextPiece = createPiece();

    // Start game loop
    requestAnimationFrame(gameLoop);
}

// Create a new random piece
function createPiece() {
    const pieces = Object.keys(SHAPES);
    const type = pieces[Math.floor(Math.random() * pieces.length)];
    return {
        type: type,
        shape: SHAPES[type][0],
        rotation: 0,
        x: Math.floor(COLS / 2) - Math.floor(SHAPES[type][0][0].length / 2),
        y: 0,
        color: COLORS[type]
    };
}

// Draw a block
function drawBlock(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);

    // Add highlight for 3D effect
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE / 3, BLOCK_SIZE / 3);
}

// Draw the board
function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                drawBlock(ctx, x, y, board[y][x]);
            }
        }
    }
}

// Draw the current piece
function drawPiece() {
    if (!currentPiece) return;

    const shape = currentPiece.shape;
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                drawBlock(ctx, currentPiece.x + x, currentPiece.y + y, currentPiece.color);
            }
        }
    }
}

// Draw the next piece preview
function drawNextPiece() {
    nextCtx.fillStyle = '#fff';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

    if (!nextPiece) return;

    const shape = nextPiece.shape;
    const offsetX = (nextCanvas.width - shape[0].length * BLOCK_SIZE) / 2;
    const offsetY = (nextCanvas.height - shape.length * BLOCK_SIZE) / 2;

    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                nextCtx.fillStyle = nextPiece.color;
                nextCtx.fillRect(
                    offsetX + x * BLOCK_SIZE,
                    offsetY + y * BLOCK_SIZE,
                    BLOCK_SIZE,
                    BLOCK_SIZE
                );
                nextCtx.strokeStyle = '#000';
                nextCtx.lineWidth = 2;
                nextCtx.strokeRect(
                    offsetX + x * BLOCK_SIZE,
                    offsetY + y * BLOCK_SIZE,
                    BLOCK_SIZE,
                    BLOCK_SIZE
                );
            }
        }
    }
}

// Check collision
function checkCollision(piece, offsetX = 0, offsetY = 0) {
    const shape = piece.shape;
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                const newX = piece.x + x + offsetX;
                const newY = piece.y + y + offsetY;

                // Check boundaries
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }

                // Check board collision (don't check if above the board)
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Merge piece to board
function mergePiece() {
    const shape = currentPiece.shape;
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                const boardY = currentPiece.y + y;
                const boardX = currentPiece.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentPiece.color;
                }
            }
        }
    }
}

// Clear completed lines
function clearLines() {
    let linesCleared = 0;

    for (let y = ROWS - 1; y >= 0; y--) {
        if (board[y].every(cell => cell !== 0)) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            linesCleared++;
            y++; // Check the same row again
        }
    }

    if (linesCleared > 0) {
        lines += linesCleared;

        // Scoring: 1 line = 100, 2 = 300, 3 = 500, 4 = 800
        const points = [0, 100, 300, 500, 800];
        score += points[linesCleared] * level;

        // Level up every 10 lines
        level = Math.floor(lines / LINES_PER_LEVEL) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);

        updateDisplay();
    }
}

// Move piece
function move(offsetX, offsetY) {
    if (!checkCollision(currentPiece, offsetX, offsetY)) {
        currentPiece.x += offsetX;
        currentPiece.y += offsetY;
        return true;
    }
    return false;
}

// Rotate piece
function rotate() {
    const type = currentPiece.type;
    const rotations = SHAPES[type];
    const nextRotation = (currentPiece.rotation + 1) % rotations.length;

    const rotatedPiece = {
        ...currentPiece,
        shape: rotations[nextRotation],
        rotation: nextRotation
    };

    // Try rotation
    if (!checkCollision(rotatedPiece)) {
        currentPiece.shape = rotatedPiece.shape;
        currentPiece.rotation = rotatedPiece.rotation;
        return;
    }

    // Try wall kicks
    const kicks = [1, -1, 2, -2];
    for (let kick of kicks) {
        rotatedPiece.x = currentPiece.x + kick;
        if (!checkCollision(rotatedPiece)) {
            currentPiece.shape = rotatedPiece.shape;
            currentPiece.rotation = rotatedPiece.rotation;
            currentPiece.x = rotatedPiece.x;
            return;
        }
    }
}

// Hard drop
function hardDrop() {
    while (move(0, 1)) {
        score += 2;
    }
    lockPiece();
}

// Lock piece and spawn new one
function lockPiece() {
    mergePiece();
    clearLines();

    currentPiece = nextPiece;
    nextPiece = createPiece();
    dropCounter = 0;

    // Check game over
    if (checkCollision(currentPiece)) {
        gameOver = true;
        showGameOver();
    }

    drawNextPiece();
}

// Drop piece
function drop() {
    if (!move(0, 1)) {
        lockPiece();
    }
    dropCounter = 0;
}

// Handle keyboard input
function handleKeyPress(e) {
    if (gameOver) return;

    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            if (!isPaused) move(-1, 0);
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (!isPaused) move(1, 0);
            break;
        case 'ArrowDown':
            e.preventDefault();
            if (!isPaused) {
                if (move(0, 1)) {
                    score += 1;
                    updateDisplay();
                }
            }
            break;
        case 'ArrowUp':
            e.preventDefault();
            if (!isPaused) rotate();
            break;
        case ' ':
            e.preventDefault();
            if (!isPaused) hardDrop();
            break;
        case 'p':
        case 'P':
            e.preventDefault();
            isPaused = !isPaused;
            break;
    }
}

// Update display
function updateDisplay() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('lines').textContent = lines;
}

// Show game over
function showGameOver() {
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Restart game
function restart() {
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    score = 0;
    level = 1;
    lines = 0;
    gameOver = false;
    isPaused = false;
    dropCounter = 0;
    dropInterval = 1000;

    currentPiece = createPiece();
    nextPiece = createPiece();

    document.getElementById('gameOver').classList.add('hidden');
    updateDisplay();
    drawNextPiece();
}

// Game loop
function gameLoop(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    if (!gameOver && !isPaused) {
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) {
            drop();
        }
    }

    drawBoard();
    drawPiece();

    requestAnimationFrame(gameLoop);
}

// Start the game when page loads
window.addEventListener('load', init);
