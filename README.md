# Tetris Game

A classic Tetris game implementation using HTML5, CSS3, and JavaScript.

## Features

- Classic Tetris gameplay with all 7 tetromino shapes (I, O, T, S, Z, J, L)
- Smooth piece rotation with wall kick support
- Progressive difficulty - speed increases with each level
- Score tracking and line counting
- Next piece preview
- Pause functionality
- Game over detection with restart option
- Responsive design with beautiful gradient background
- 3D block effects

## How to Play

1. Open `index.html` in a web browser
2. Use the following controls:
   - **← / →** - Move piece left/right
   - **↑** - Rotate piece
   - **↓** - Soft drop (move down faster)
   - **Space** - Hard drop (instant drop)
   - **P** - Pause/Resume game

## Scoring

- Single line: 100 points × level
- Double line: 300 points × level
- Triple line: 500 points × level
- Tetris (4 lines): 800 points × level
- Soft drop: 1 point per cell
- Hard drop: 2 points per cell

## Level Progression

- Level increases every 10 lines cleared
- Drop speed increases with each level
- Maximum speed reached at level 10

## Game Structure

- `index.html` - Game structure and layout
- `style.css` - Styling and visual effects
- `tetris.js` - Game logic and mechanics

## Technical Implementation

The game uses:
- HTML5 Canvas for rendering
- RequestAnimationFrame for smooth game loop
- Event listeners for keyboard controls
- Dynamic scoring and level system

Enjoy playing Tetris!
