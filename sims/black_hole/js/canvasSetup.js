import { setupCanvas } from '../../common/canvas.js'
import { HEIGHT, CVS_WIDTH } from './parameters.js'

// both page canvases cover the scene and the control panel
const { ctx: backCTX } = setupCanvas('back-canvas', CVS_WIDTH, HEIGHT)
const { cvs: drawCVS, ctx: drawCTX } = setupCanvas('draw-canvas', CVS_WIDTH, HEIGHT)

export { backCTX, drawCVS, drawCTX }
