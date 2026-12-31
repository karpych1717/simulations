import { font } from '../../../common/font.js'
import { MARGIN, SIDE, SIZE } from '../scene/field.js'
import { PULSE } from '../scene/overload.js'
import { scene } from '../scene/scene.js'
import { PALETTE_FRAMES } from './palette.js'

// in an overload the field and the palette, but not its clear button, glow
// red, on and off
const OPACITY = 0.45 // the most, so that what is under the red is always seen
const redOf = (opacity) => `rgba(215, 25, 40, ${opacity})`

// how much of the pulse, from dark to dark, has passed
let part = 0

function glow (dt) {
  if (scene.isOverloaded) {
    part = (part + dt / PULSE) % 1
  } else if (part > 0) {
    // after an overload the red only fades: if it was growing, the pulse goes on
    // from its other half, where it is as bright
    part = Math.max(part, 1 - part) + dt / PULSE
    if (part >= 1) part = 0
  }
}

const FIELD = { x: MARGIN, y: MARGIN, width: SIZE, height: SIZE }

const WORD = 'перевантаження'
const WORD_SIZE = 40
const WORD_PADDING = 24

function drawAlarm (ctx, dt) {
  glow(dt)

  ctx.fillStyle = redOf(OPACITY * (1 - Math.cos(2 * Math.PI * part)) / 2)
  for (const { x, y, width, height } of [FIELD, ...PALETTE_FRAMES]) {
    ctx.fillRect(x, y, width, height)
  }

  if (scene.isOverloaded) drawWord(ctx)
}

// in the middle of the field
function drawWord (ctx) {
  ctx.font = font(WORD_SIZE)
  const width = ctx.measureText(WORD).width + 2 * WORD_PADDING
  const height = WORD_SIZE + 2 * WORD_PADDING

  ctx.fillStyle = redOf(OPACITY)
  ctx.fillRect((SIDE - width) / 2, (SIDE - height) / 2, width, height)

  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(WORD, SIDE / 2, SIDE / 2)
}

export { drawAlarm }
