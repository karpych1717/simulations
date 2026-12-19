import { HEIGHT, CVS_WIDTH } from './parameters.js'

// both page canvases cover the scene and the control panel
function canvasSetup (id) {
  const cvs = document.getElementById(id)
  cvs.width = CVS_WIDTH
  cvs.height = HEIGHT

  return { cvs, ctx: cvs.getContext('2d') }
}

const { ctx: backCTX } = canvasSetup('back-canvas')
const { cvs: drawCVS, ctx: drawCTX } = canvasSetup('draw-canvas')

export { backCTX, drawCVS, drawCTX }
