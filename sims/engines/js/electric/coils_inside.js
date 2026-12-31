import { CANVAS } from '../../../common/colors.js'
import { DARK_STEEL, RED } from '../colors.js'
import { drawDisc, drawLine, drawShape } from '../drawing.js'
import {
  BLUE, BRUSH, COILS, LIVE, MINUS, PLUS,
  poleColor, segmentColor, wireColor,
  coilAngle, isTouching, windingOf,
  drawCoil, drawPlusAndMinus, drawTurned
} from './parts.js'

// the coils turn between the magnets, and the ring on the axle turns with
// them between two brushes: the current goes from the plus one into the coil
// whose segment it touches, and to the minus one out of another coil, so
// their outer ends are different poles

const COIL = { halfWidth: 8, inside: 14, outside: 49, winding: windingOf(10, 21.5, 6) }

// the arcs of the engine: the radius of the middle, half of the angle.
// The joint is a circle that wires the outer ends of the coils together
const JOINT = { radius: 45.5, width: 2.1, half: Math.PI }
const SHOE = { radius: 51, width: 6, half: 0.82 } // on the outer end of a core
const SEGMENT = { radius: 13, width: 6, half: 0.96 } // of the ring

// the brushes are wider than the gaps of the ring, so at a gap a brush touches
// both segments
const HALF_BRUSH = 0.16

const PLUS_BRUSH = -Math.PI / 2
const MINUS_BRUSH = Math.PI / 2

// each magnet is two layers, its poles
const INNER_POLE = { radius: 60.75, width: 7.5, half: 0.85 }
const OUTER_POLE = { radius: 68.25, width: 7.5, half: 0.85 }

const plusWire = [PLUS, [-8, 80.9], [0, 72.9], [0, 30]]
const minusWire = [MINUS, [-80, 56.5], [-80, -80], [0, -80], [0, -30]]

// the angle of its middle is from the right, clockwise, as the canvas has it
function drawArc (ctx, { radius, width, half }, angle, color) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'butt'

  ctx.beginPath()
  ctx.arc(0, 0, radius, angle - half, angle + half)
  ctx.stroke()
}

function drawMagnet (ctx, angle, innerPole, outerPole) {
  drawArc(ctx, INNER_POLE, angle, innerPole)
  drawArc(ctx, OUTER_POLE, angle, outerPole)
}

function drawTop (ctx, current) {
  drawCoil(ctx, COIL, current)
  drawArc(ctx, SHOE, -Math.PI / 2, poleColor(current))

  drawLine(ctx, [COIL.winding[0], [-7, -12]], wireColor(current))
  drawArc(ctx, SEGMENT, -Math.PI / 2, segmentColor(current))
}

function drawRotor (ctx, angle, currents) {
  ctx.save()
  ctx.rotate(-angle)

  drawArc(ctx, JOINT, 0, LIVE.back)
  for (const i of COILS) drawTurned(ctx, i, () => drawTop(ctx, currents[i]))
  drawDisc(ctx, [0, 0], 3.5, DARK_STEEL)

  ctx.restore()
}

// the bottom brush with its wire, or the top one: they are before the coils,
// with a dark edge not to be lost on them
function drawBrush (ctx, wire, side) {
  // between two heights, this wide to each side there
  const drawPart = ([from, halfFrom], [to, halfTo], color) => drawShape(ctx, [
    [-halfFrom, side * from], [halfFrom, side * from], [halfTo, side * to], [-halfTo, side * to]
  ], color)

  drawLine(ctx, wire, CANVAS, 5)
  drawPart([17, 5], [31.5, 5], CANVAS)

  drawLine(ctx, wire, LIVE.wire)
  drawPart([15.8, 2.6], [22, 3.5], BRUSH)
  drawPart([22, 3.5], [30, 3.5], LIVE.wire)
}

function drawCoilsInside (ctx, angle) {
  const isUnder = (brush, i) =>
    isTouching(brush, angle + coilAngle(i), SEGMENT.half + HALF_BRUSH)

  const currents = COILS.map(i => {
    if (isUnder(PLUS_BRUSH, i)) return 1
    if (isUnder(MINUS_BRUSH, i)) return -1
    return 0
  })

  drawMagnet(ctx, Math.PI, RED, BLUE)
  drawMagnet(ctx, 0, BLUE, RED)

  drawRotor(ctx, angle, currents)

  drawBrush(ctx, plusWire, 1)
  drawBrush(ctx, minusWire, -1)
  drawPlusAndMinus(ctx)
}

export { drawCoilsInside }
