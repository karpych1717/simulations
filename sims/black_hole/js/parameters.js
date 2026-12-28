import { GAP, PADDING } from '../../common/layout.js'
import { SLIDER_WIDTH } from '../../common/slider.js'

// scene size (black hole area)
const WIDTH = 500
const HEIGHT = 500

// the panel is right of the scene, and its copy for a portrait screen under
// it (see layout.js): three slider frames side by side, 5 px between them
const SLIDER_STEP = SLIDER_WIDTH + 5
const PANEL_WIDTH = 2 * SLIDER_STEP + SLIDER_WIDTH

// scene center on the canvases, where the black hole sits
const CX = PADDING + WIDTH / 2
const CY = PADDING + HEIGHT / 2

// the canvases: the scene with the panel right of it or under it
const LANDSCAPE = [PADDING + WIDTH + GAP + PANEL_WIDTH + PADDING, PADDING + HEIGHT + PADDING]
const PORTRAIT = [PADDING + WIDTH + PADDING, PADDING + HEIGHT + GAP + PANEL_WIDTH + PADDING]

export { CX, CY, HEIGHT, LANDSCAPE, PANEL_WIDTH, PORTRAIT, SLIDER_STEP, WIDTH }
