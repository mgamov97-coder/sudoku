# Sudoku Browser Game

## Project Overview
Browser-based Sudoku game built with vanilla HTML + CSS + JavaScript. No frameworks, no build tools — opens directly in browser.

## Design Requirements

### Visual Style
- Bright and colorful theme
- Saturated colors, gradients, vibrant UI
- Modern game-like appearance

### Difficulty Levels
- Easy (many open cells)
- Medium (balanced)
- Hard (few open cells)
- Expert (minimum hints, logic-intensive)

### Features
- **Timer** — counts time elapsed during the game
- **Hints** — button to reveal one correct cell
- **Error checking** — highlight incorrect digits in red automatically
- **Notes / Pencil mode** — write candidate digits in small size inside cells
- **Numpad on screen** — clickable 1–9 buttons below the board
- **Keyboard input** — type digits 1–9 from keyboard simultaneously

### Input Methods
- On-screen numpad (buttons 1–9 + erase)
- Physical keyboard (digits 1–9, Backspace/Delete to erase)
- Both work at the same time

## File Structure
- `index.html` — game layout and structure
- `style.css` — all visual styling
- `script.js` — game logic (generator, solver, UI)
- `CLAUDE.md` — this file

## Technical Notes
- Sudoku generator uses backtracking algorithm
- Puzzle is generated fresh each new game
- Notes mode stores candidate numbers per cell
- Selected cell highlights its row, column, and 3×3 box
- Same-number cells are highlighted when a cell is selected
