import { setupCanvas } from '../../common/canvas.js'
import { LANDSCAPE } from './parameters.js'

// both page canvases cover the scene and the control panel
const { cvs: backCVS, ctx: backCTX } = setupCanvas('back-canvas', ...LANDSCAPE)
const { cvs: drawCVS, ctx: drawCTX } = setupCanvas('draw-canvas', ...LANDSCAPE)

export { backCVS, backCTX, drawCVS, drawCTX }
