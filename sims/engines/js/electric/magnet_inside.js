import { DARK_STEEL } from '../colors.js'
import { drawDisc, drawLine, drawShape } from '../drawing.js'
import {
  BRUSH, COILS, LIVE, MINUS, PLUS, STANDING_COIL,
  backColor, segmentColor, wireColor,
  coilAngle, isTouching,
  drawBarMagnet, drawCoil, drawPlusAndMinus, drawTurned
} from './parts.js'

// the magnet turns between the coils, and the brush turns with it inside
// the ring: the coil whose segment it touches gets the current

// the inner end of the top coil is wired to its segment here
const CONTACT = [25.9, -39]

const plusWire = [PLUS, [-15.9, 70.3], [-15.9, 34], [0, 0]]

// to the outer ends of the coils
const minusWires = [
  [MINUS, [-77.2, 59.3], [-77.2, -72.1], [-13.7, -72.1]],
  [MINUS, [-55.6, 47.9]],
  [MINUS, [-85.2, 80.9], [-85.2, -83.2], [69.3, -83.2], [69.3, 24.2]]
]

// the ring; the segments are a bit narrower inside than outside
const RING = 40
const RING_INSIDE = 34.9
const HALF_SEGMENT = 1.007
const HALF_SEGMENT_INSIDE = 0.951

// when the magnet stands with its red pole up. The brush is narrower than
// a gap of the ring, so there it touches nothing
const BRUSH_ANGLE = 2.805
const HALF_BRUSH = 0.058

function drawWires (ctx, currents) {
  drawLine(ctx, plusWire, LIVE.wire)
  for (const i of COILS) {
    drawLine(ctx, minusWires[i], wireColor(currents[i]))
  }

  drawPlusAndMinus(ctx)
}

function drawRotor (ctx, angle) {
  ctx.save()
  ctx.rotate(-angle)

  drawBarMagnet(ctx, 10.8, 23.8)

  // the arm to the right, its brush goes under the ring
  ctx.rotate(-BRUSH_ANGLE)

  drawShape(ctx, [[30, -3.5], [35.7, -2.1], [35.7, 2.1], [30, 3.5]], BRUSH)
  drawDisc(ctx, [0, 0], 3.5, LIVE.wire)
  drawShape(ctx, [[0, -3.5], [30.3, -3.5], [30.3, 3.5], [0, 3.5]], LIVE.wire)
  drawDisc(ctx, [0, 0], 1.45, DARK_STEEL)

  ctx.restore()
}

function drawTop (ctx, current) {
  drawLine(ctx, [CONTACT, STANDING_COIL.winding[0]], backColor(current))
  drawCoil(ctx, STANDING_COIL, current)

  // the segment with its lug
  drawShape(ctx,
    [[23.7, -43.1], [30.7, -38.2], [28.4, -27.4], [14.3, -37.3]], segmentColor(current))
  ctx.beginPath()
  ctx.arc(0, 0, RING, -Math.PI / 2 - HALF_SEGMENT, -Math.PI / 2 + HALF_SEGMENT)
  ctx.arc(0, 0, RING_INSIDE,
    -Math.PI / 2 + HALF_SEGMENT_INSIDE, -Math.PI / 2 - HALF_SEGMENT_INSIDE, true)
  ctx.fill()

  drawDisc(ctx, CONTACT, 1.2, wireColor(current))
}

// the wires are under the rotor, and the ring is over its brush
function drawMagnetInside (ctx, angle) {
  const isFed = (i) =>
    isTouching(angle + BRUSH_ANGLE, coilAngle(i), HALF_SEGMENT_INSIDE + HALF_BRUSH)

  const currents = COILS.map(i => isFed(i) ? 1 : 0)

  drawWires(ctx, currents)
  drawRotor(ctx, angle)
  for (const i of COILS) drawTurned(ctx, i, () => drawTop(ctx, currents[i]))
}

export { drawMagnetInside }
