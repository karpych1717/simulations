import { lineColor } from '../../common/colors.js'
import { PADDING } from '../../common/layout.js'

const BOX_SIZE = 500

const box = { x: PADDING, y: PADDING, width: BOX_SIZE, height: BOX_SIZE }

function drawBox (ctx) {
  ctx.strokeStyle = lineColor()
  ctx.lineWidth = 1
  ctx.strokeRect(PADDING, PADDING, BOX_SIZE, BOX_SIZE)
}

export { BOX_SIZE, box, drawBox }
