// scene size (black hole area)
const WIDTH = 500
const HEIGHT = 500

// the scene is in a frame with a margin around it, as in the other
// simulations; the panel is right of it, and its copy for a portrait screen
// under it: the gap keeps the copy that is not shown beyond the canvas
// border (see layout.js)
const PADDING = 10
const GAP = PADDING + 3
// three slider frames, 5 px between them
const PANEL_WIDTH = 112

// scene center on the canvases, where the black hole sits
const CX = PADDING + WIDTH / 2
const CY = PADDING + HEIGHT / 2

// the canvases: the scene with the panel right of it or under it
const LANDSCAPE = [PADDING + WIDTH + GAP + PANEL_WIDTH + PADDING, PADDING + HEIGHT + PADDING]
const PORTRAIT = [PADDING + WIDTH + PADDING, PADDING + HEIGHT + GAP + PANEL_WIDTH + PADDING]

// the noise is pixelated with 2x2 blocks
const BLOCK = 2

// frame interval, ms
const DT = 33

export { WIDTH, HEIGHT, PADDING, GAP, PANEL_WIDTH, CX, CY, LANDSCAPE, PORTRAIT, BLOCK, DT }
