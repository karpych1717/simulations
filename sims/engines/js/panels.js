import { BRIGHT, CANVAS, PANEL, lineColor, textColor } from '../../common/colors.js'
import { font } from '../../common/font.js'
import { choice, speedSlider } from './controls.js'
import { drawDisc, drawRect } from './drawing.js'
import { GROUPS } from './engines.js'
import {
  BOTTOM_LIST, FIELD, GROUP_WIDTH, LANDSCAPE, PORTRAIT, RIGHT_LIST, groupPlaces, itemAt
} from './places.js'

// all that is drawn around the engine: the fields, the list of the engines and
// the texts in the corners of the field

const FIELD_RADIUS = 8

const drawField = (ctx, place) => drawRect(ctx, place, CANVAS, FIELD_RADIUS)

function drawFields (ctx) {
  ctx.fillStyle = PANEL
  ctx.fillRect(0, 0, LANDSCAPE[0], PORTRAIT[1])

  for (const place of [FIELD, RIGHT_LIST, BOTTOM_LIST]) drawField(ctx, place)
}

function drawText (ctx, text, [x, y], color, size = 14) {
  ctx.fillStyle = color
  ctx.font = font(size)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y + 1)
}

// the mark of a chosen line
const drawMark = (ctx, x, y, height) =>
  drawRect(ctx, { x, y, width: 3, height }, lineColor(), 1.5)

function drawItem (ctx, engine, place) {
  const { x, y, height } = place
  const isChosen = engine === choice.engine

  if (isChosen || engine === choice.hovered) {
    drawRect(ctx, place, textColor(isChosen ? 0.16 : 0.07), 6)
  }
  if (isChosen) drawMark(ctx, x, y + 7, height - 14)

  drawText(ctx, engine.name, [x + 14, y + height / 2], isChosen ? BRIGHT : textColor(0.85))
}

function drawGroup (ctx, { name, engines }) {
  drawText(ctx, name, [0, 9], textColor(0.6), 13)
  ctx.fillStyle = textColor(0.25)
  ctx.fillRect(0, 22, GROUP_WIDTH, 1)

  engines.forEach((engine, i) => drawItem(ctx, engine, itemAt(i)))
}

function drawLists (ctx) {
  GROUPS.forEach((group, i) => {
    for (const { x, y, zoom } of groupPlaces(i)) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(zoom, zoom)
      drawGroup(ctx, group)
      ctx.restore()
    }
  })
}

// from the edges of the field to the texts in its corners, between their lines
const CORNER = 24
const LINE_HEIGHT = 22

const lineFromTop = (i) => FIELD.y + CORNER + i * LINE_HEIGHT

const lineFromBottom = (i, count) =>
  FIELD.y + FIELD.height - CORNER - (count - 1 - i) * LINE_HEIGHT

// what the colors mean, on the right
const COLORS_WIDTH = 72

function drawColors (ctx) {
  const { colors, areColorsOnTop } = choice.engine
  const x = FIELD.x + FIELD.width - CORNER - COLORS_WIDTH

  colors.forEach(([name, color], i) => {
    const y = areColorsOnTop ? lineFromTop(i) : lineFromBottom(i, colors.length)

    drawDisc(ctx, [x + 5, y], 5, color)
    drawText(ctx, name, [x + 20, y], textColor(0.7), 13)
  })
}

// the strokes of a piston engine, on the left, the one that goes now is bright
function drawStrokes (ctx, angle) {
  const { strokes } = choice.engine
  if (strokes === undefined) return

  const now = Math.floor(angle / Math.PI) % strokes.length
  const x = FIELD.x + CORNER

  strokes.forEach((name, i) => {
    const y = lineFromBottom(i, strokes.length)

    if (i === now) drawMark(ctx, x, y - 7, 14)
    drawText(ctx, name, [x + 10, y], i === now ? BRIGHT : textColor(0.4), 13)
  })
}

function drawPanels (ctx, angle) {
  drawLists(ctx)
  drawColors(ctx)
  drawStrokes(ctx, angle)
  speedSlider.drawIt(ctx)
}

export { drawField, drawFields, drawPanels }
