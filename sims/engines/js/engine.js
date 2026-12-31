import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { choice, followPointer, speedSlider } from './controls.js'
import { drawField, drawFields, drawPanels } from './panels.js'
import { FIELD, LANDSCAPE, PORTRAIT } from './places.js'

// the canvas is drawn twice as big as it is shown, to be sharp on any screen
const SHARPNESS = 2

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

function sharpen () {
  cvs.style.width = `${cvs.width}px`

  cvs.width *= SHARPNESS
  cvs.height *= SHARPNESS
  ctx.scale(SHARPNESS, SHARPNESS)
}

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT, redraw: sharpen })

const SCALE = 2.5 // px in a millimeter

// a new engine appears from the dark in this time, ms
const APPEARING = 250
let shown = APPEARING // how long it is shown

followPointer(cvs, () => { shown = 0 })

function drawEngine (angle) {
  const { draw, middle } = choice.engine

  ctx.save()
  ctx.translate(FIELD.x + FIELD.width / 2, FIELD.y + FIELD.height / 2)
  ctx.scale(SCALE, SCALE)
  ctx.translate(-middle[0], -middle[1])
  draw(ctx, angle)
  ctx.restore()

  if (shown < APPEARING) {
    ctx.save()
    ctx.globalAlpha = 1 - shown / APPEARING
    drawField(ctx, FIELD)
    ctx.restore()
  }
}

// all the engines turn together, counterclockwise. The angle is of two
// turns, as long as the cycle of four strokes is
let angle = 0

animate((dt) => {
  // dt is in ms, the speed in rad/s
  angle = (angle + speedSlider.value * dt / 1000) % (4 * Math.PI)
  shown += dt

  drawFields(ctx)
  drawEngine(angle)
  drawPanels(ctx, angle)
})
