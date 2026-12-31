import { CANVAS, lineColor } from '../../common/colors.js'
import { PADDING } from '../../common/layout.js'

const FIELD_SIZE = 500

const field = { x: PADDING, y: PADDING, width: FIELD_SIZE, height: FIELD_SIZE }

function drawField (ctx) {
  ctx.fillStyle = CANVAS
  ctx.fillRect(PADDING, PADDING, FIELD_SIZE, FIELD_SIZE)

  ctx.strokeStyle = lineColor()
  ctx.lineWidth = 1
  ctx.strokeRect(PADDING, PADDING, FIELD_SIZE, FIELD_SIZE)
}

export { FIELD_SIZE, drawField, field }
