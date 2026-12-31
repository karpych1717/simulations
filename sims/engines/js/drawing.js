// what all the engines are drawn with, the colors are of CSS

// a color between two ones, the part of the second is from 0 to 1
const mix = (from, to, part) => `color-mix(in srgb, ${to} ${part * 100}%, ${from})`

function drawLine (ctx, points, color, width = 2.1) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  for (const point of points) ctx.lineTo(...point)
  ctx.stroke()
}

function drawShape (ctx, points, color) {
  ctx.fillStyle = color

  ctx.beginPath()
  for (const point of points) ctx.lineTo(...point)
  ctx.fill()
}

// the radius of the corners is as for roundRect
function drawRect (ctx, { x, y, width, height }, color, radius = 0) {
  ctx.fillStyle = color

  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}

// a rectangle by its edges
function drawBox (ctx, [left, top, right, bottom], color, radius) {
  drawRect(ctx, { x: left, y: top, width: right - left, height: bottom - top }, color, radius)
}

function drawDisc (ctx, [x, y], radius, color) {
  ctx.fillStyle = color

  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fill()
}

// from the middle of an arrow to its ends
const ARROW = 4.5

// a bright arrow with its middle at the point, turned from the right clockwise;
// with a negative scale it points back
function drawArrow (ctx, [x, y], angle, scale = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(scale, scale)
  drawShape(ctx, [
    [-ARROW, -0.7], [0, -0.7], [0, -2.8], [ARROW, 0], [0, 2.8], [0, 0.7], [-ARROW, 0.7]
  ], '#f2f6ff')
  ctx.restore()
}

export { ARROW, drawArrow, drawBox, drawDisc, drawLine, drawRect, drawShape, mix }
