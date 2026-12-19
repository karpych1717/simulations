// scene size (black hole area)
const WIDTH = 500
const HEIGHT = 500

// scene center, where the black hole sits
const CX = WIDTH / 2
const CY = HEIGHT / 2

// both pictures, the nebula and the noise, are pixelated with 4x4 blocks
const BLOCK = 4

// control panel on the right side of the canvas
const PANEL_WIDTH = 85
const CVS_WIDTH = WIDTH + PANEL_WIDTH

// frame interval, ms
const DT = 33

export { WIDTH, HEIGHT, CX, CY, BLOCK, CVS_WIDTH, DT }
