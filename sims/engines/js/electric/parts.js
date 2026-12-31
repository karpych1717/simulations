import { CANVAS } from '../../../common/colors.js'
import { DARK_STEEL, LIGHT_STEEL, RED, STEEL } from '../colors.js'
import { drawBox, drawDisc, drawLine, mix } from '../drawing.js'

// what the electric engines are made of. All is in millimeters from the axle,
// y goes down, and the angles are counterclockwise from the right. An engine
// has three coils, numbered counterclockwise from the top one, each with its
// segment of a ring: they are drawn as the top one, turned

const SECTOR = 2 * Math.PI / 3
const COILS = [0, 1, 2]
const coilAngle = (i) => Math.PI / 2 + i * SECTOR

// red and blue are the poles of the magnets only, bright copper is where
// the current goes only; a coil without the current is dull and has no poles.
// The current in a coil is from -1 to 1, the weaker the duller; the outer
// end of the coil is the red pole when it is positive
const BLUE = '#4c8fe0'

const LIVE = { wire: '#ffbe5c', back: '#c98a3c', segment: '#dbe3f5' }
const IDLE = { wire: '#7d5f52', back: '#54424a', segment: STEEL }

const BRUSH = LIGHT_STEEL

const wireColor = (current) => mix(IDLE.wire, LIVE.wire, Math.abs(current))
const backColor = (current) => mix(IDLE.back, LIVE.back, Math.abs(current))
const segmentColor = (current) => mix(IDLE.segment, LIVE.segment, Math.abs(current))
const poleColor = (current) => mix(DARK_STEEL, current > 0 ? RED : BLUE, Math.abs(current))

const PLUS = [-26.5, 80.9]
const MINUS = [-55.6, 80.9]

// if a brush touches a segment of a ring, by the angles of their middles;
// the reach is a half of the segment and a half of the brush
const isTouching = (brush, segment, reach) => Math.cos(brush - segment) > Math.cos(reach)

// an empty circle, what is in it is drawn after it
const TERMINAL = 8.55

function drawTerminal (ctx, point) {
  drawDisc(ctx, point, TERMINAL + 1.3, LIVE.wire)
  drawDisc(ctx, point, TERMINAL, CANVAS)
}

function drawPlusAndMinus (ctx) {
  for (const [x, y] of [PLUS, MINUS]) {
    drawTerminal(ctx, [x, y])

    ctx.fillStyle = LIVE.wire
    ctx.fillRect(x - 5.5, y - 1.3, 11, 2.6)
  }

  ctx.fillRect(PLUS[0] - 1.3, PLUS[1] - 5.5, 2.6, 11)
}

// it stands with its red pole up
function drawBarMagnet (ctx, halfWidth, halfLength) {
  drawBox(ctx, [-halfWidth, -halfLength, halfWidth, 0], RED, [2, 2, 0, 0])
  drawBox(ctx, [-halfWidth, 0, halfWidth, halfLength], BLUE, [0, 0, 2, 2])
}

// the vertices of the wire of the top coil, from its inner end to its outer
// one: it goes before the core to the right and behind it to the left
const windingOf = (halfWidth, start, turns) =>
  Array.from({ length: 2 * turns + 1 }, (_, i) =>
    [i % 2 === 0 ? -halfWidth : halfWidth, -start - 1.91 * i])

// the coils that stand around a magnet
const STANDING_COIL = {
  halfWidth: 12, inside: 38, outside: 77.4, winding: windingOf(13.7, 41.5, 8)
}

// the core with its wire
function drawCoil (ctx, { halfWidth, inside, outside, winding }, current) {
  const middle = -(outside + inside) / 2

  for (let i = 1; i < winding.length; i += 2) {
    drawLine(ctx, [winding[i], winding[i + 1]], backColor(current))
  }

  drawBox(ctx, [-halfWidth, -outside, halfWidth, middle], poleColor(current), [2, 2, 0, 0])
  drawBox(ctx, [-halfWidth, middle, halfWidth, -inside], poleColor(-current))

  for (let i = 0; i < winding.length - 1; i += 2) {
    drawLine(ctx, [winding[i], winding[i + 1]], wireColor(current))
  }
}

// draws the i-th coil, or what goes with it, by drawTop, as the top one
function drawTurned (ctx, i, drawTop) {
  ctx.save()
  ctx.rotate(-i * SECTOR)
  drawTop()
  ctx.restore()
}

export {
  BLUE, BRUSH, COILS, LIVE, MINUS, PLUS, STANDING_COIL, TERMINAL,
  backColor, poleColor, segmentColor, wireColor,
  coilAngle, isTouching, windingOf,
  drawBarMagnet, drawCoil, drawPlusAndMinus, drawTerminal, drawTurned
}
