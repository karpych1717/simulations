import { DARK_STEEL } from '../colors.js'
import { drawArrow, drawDisc, drawLine } from '../drawing.js'
import {
  COILS, LIVE, STANDING_COIL, TERMINAL,
  coilAngle, wireColor,
  drawBarMagnet, drawCoil, drawTerminal, drawTurned
} from './parts.js'

// the magnet turns between the coils, with no brush: each coil has its own
// source of the alternating current, a third of the period behind the
// previous one, so their field turns on its own, and the magnet follows it

// for each coil, from its source to its outer end; the sources are in a row
// under the axle
const wires = [
  [[-29.1, 80.9], [-77.2, 80.9], [-77.2, -72.1], [-13.7, -72.1]],
  [[0, 80.9], [0, 58], [-55.6, 58], [-55.6, 47.9]],
  [[29.1, 80.9], [69.3, 80.9], [69.3, 24.2]]
]

// the arrows next to the wires show the currents: where they point when the
// current goes out of the source, and how big the longest ones are
const arrows = [
  { point: [-50, 74.5], angle: Math.PI },
  { point: [6.5, 64.5], angle: -Math.PI / 2 },
  { point: [50, 74.5], angle: 0 }
]
const ARROW_SCALE = 1.3

// the inner ends of the coils are wired together by a circle; the sum of
// the three currents is always 0, so it needs no other wire
const JOINT = 43.7

// the wave in a source, one period is as long as the circle is wide
const WAVE_HEIGHT = 5

// the red pole is this far behind the field that pulls it
const LAG = 0.4

// the current of the source in time: the dot is now, the past is on the left.
// It is over the line while the current goes out of the source, the outer end
// of the coil is blue then
function drawSource (ctx, [x, y], phase) {
  const pointAt = (part) =>
    [x + part * TERMINAL, y + WAVE_HEIGHT * Math.cos(phase + part * Math.PI)]

  drawTerminal(ctx, [x, y])

  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, TERMINAL, 0, 2 * Math.PI)
  ctx.clip()

  drawLine(ctx, [[x - TERMINAL, y], [x + TERMINAL, y]], wireColor(0), 0.5)
  drawLine(ctx, Array.from({ length: 41 }, (_, i) => pointAt(i / 20 - 1)), LIVE.back, 1.2)
  drawDisc(ctx, pointAt(0), 1.9, LIVE.wire)

  ctx.restore()
}

function drawJoint (ctx) {
  ctx.strokeStyle = LIVE.back
  ctx.lineWidth = 2.1

  ctx.beginPath()
  ctx.arc(0, 0, JOINT, 0, 2 * Math.PI)
  ctx.stroke()
}

function drawMagnet (ctx, angle) {
  ctx.save()
  ctx.rotate(-angle)
  drawBarMagnet(ctx, 11, 31)
  ctx.restore()

  drawDisc(ctx, [0, 0], 3, DARK_STEEL)
}

function drawThreePhase (ctx, angle) {
  // the red pole is up at the angle 0
  const field = angle + Math.PI / 2 + LAG
  const phases = COILS.map(i => field - coilAngle(i))
  const currents = phases.map(phase => Math.cos(phase))

  for (const i of COILS) {
    drawLine(ctx, wires[i], wireColor(currents[i]))
    drawSource(ctx, wires[i][0], phases[i])
    drawArrow(ctx, arrows[i].point, arrows[i].angle, -currents[i] * ARROW_SCALE)
  }

  drawJoint(ctx)
  drawMagnet(ctx, angle)
  for (const i of COILS) {
    drawTurned(ctx, i, () => drawCoil(ctx, STANDING_COIL, currents[i]))
  }
}

export { drawThreePhase }
