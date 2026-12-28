import { lineColor } from '../../common/colors.js'
import { clamp } from '../../common/geometry.js'

// the place of the axes on the canvas; the curves and the points are in
// numbers, from -π to π both ways
const axes = { x: 15, y: 15, width: 400, height: 400 }

const PIXEL_SIZE = 2 * Math.PI / axes.width

const CENTER_X = axes.x + axes.width / 2
const CENTER_Y = axes.y + axes.height / 2

const xToPx = (x) => CENTER_X + x / PIXEL_SIZE
const yToPx = (y) => CENTER_Y - y / PIXEL_SIZE

const xToNumber = (px) => (px - CENTER_X) * PIXEL_SIZE
const yToNumber = (px) => (CENTER_Y - px) * PIXEL_SIZE

// the frame of a block: a line just outside it, the same as the border
// of the canvas
function drawFrame (ctx, { x, y, width, height }) {
  ctx.lineWidth = 2
  ctx.strokeStyle = lineColor(0.6)
  ctx.strokeRect(x - 1, y - 1, width + 2, height + 2)
}

// the points the curves are fitted to, evenly along the axes
const POINTS = 30
const POINT_RADIUS = 5 // px

const flatPoints = () => Array.from({ length: POINTS }, (_, i) => ({
  x: xToNumber(axes.x + (i + 0.5) * axes.width / POINTS),
  y: 0
}))

// the point above or under the pointer comes to its height, but not out
// of the axes: a drag along the axes draws a line of points
function dragPoint (points, { offsetX, offsetY }) {
  const point = points.find(({ x }) => Math.abs(offsetX - xToPx(x)) <= POINT_RADIUS)
  if (point === undefined) return

  const top = axes.y + POINT_RADIUS
  const bottom = axes.y + axes.height - POINT_RADIUS

  point.y = yToNumber(clamp(offsetY, top, bottom))
}

function drawPoint (ctx, { x, y }) {
  ctx.fillStyle = '#01ebff'
  ctx.lineWidth = 2
  ctx.strokeStyle = 'black'

  ctx.beginPath()
  ctx.arc(xToPx(x), yToPx(y), POINT_RADIUS, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()
}

// between the ends of the straight pieces of a curve, px
const CURVE_STEP = 4

function drawCurve (ctx, curve, harmonics) {
  ctx.lineWidth = 3
  ctx.strokeStyle = curve.color

  ctx.beginPath()
  for (let px = axes.x; px <= axes.x + axes.width; px += CURVE_STEP) {
    ctx.lineTo(px, yToPx(curve.at(xToNumber(px), harmonics)))
  }
  ctx.stroke()
}

function drawAxes (ctx, curves, points, harmonics) {
  const { x, y, width, height } = axes

  drawFrame(ctx, axes)

  ctx.save()

  // the curves are not seen beyond the axes
  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.clip()

  ctx.fillStyle = 'black'
  ctx.fillRect(x, y, width, height)

  for (const curve of curves) drawCurve(ctx, curve, harmonics)
  for (const point of points) drawPoint(ctx, point)

  ctx.restore()
}

export { axes, dragPoint, drawAxes, drawFrame, flatPoints }
