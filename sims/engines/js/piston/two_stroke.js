import { drawBox, drawShape, mix } from '../drawing.js'
import {
  INJECTOR_X, MIXTURE, SMOKE,
  airToMixture, burning, drawFlow, gas, inPipe, pressedGas, thinSmoke
} from './gases.js'
import {
  BLOCK, PIPE_END,
  bottomAt, topAt, wayDown,
  drawBlock, drawCrank, drawHead, drawInjector, drawInside, drawPipe, drawPiston, drawSparkPlug
} from './parts.js'

// a cycle is one turn of the crank, and there are no valves: the piston
// itself opens and closes the ports in the wall. Going up, it presses the
// mixture over it and takes a new one in under it, going down it lets the
// smoke out, then pushes the new mixture over itself by the side channel
const STROKES = ['робочий хід', 'стиск']

// the piston is long, not to open the ports from under it
const ENGINE = { crank: 17, rod: 66, top: 14, bottom: 22, bowl: 0 }

// the ports on the right, their tops and bottoms: the smoke goes out by the
// upper one, and the mixture comes under the piston by the lower one
const OUT = [-73, -62]
const IN = [-50, -41]

const INJECTOR = {
  nozzle: [INJECTOR_X, IN[1] - 0.5],
  turn: Math.PI * 3 / 4,
  rays: [[-17, -2], [-16, -4.5], [-11, -7]]
}

// the channel on the left, from the crankcase to its port in the cylinder
const channel = [
  [-26, -70], [-40, -70], [-43, -67], [-43, -17], [-40, -14], [-20, -14], [-20, -24],
  [-33, -24], [-35, -26], [-35, -60], [-33, -62], [-26, -62]
]

// where the gases flow; the arrows of the air do not go over the drops
const wayOut = [[26, -67.5], [PIPE_END, -67.5]]
const wayIn = [[PIPE_END, -45.5], [INJECTOR_X, -45.5]]
const wayUp = [[-24, -19], [-39, -19], [-39, -66], [-24, -66]]

// the phases when the piston opens the upper port and the channel, it closes
// them as far from the end of the turn
const OUT_OPENS = 1.87
const CHANNEL_OPENS = 2.08

// the color over the piston
function overAt (phase) {
  if (phase < OUT_OPENS) return burning(pressedGas(MIXTURE, 1), phase / OUT_OPENS, 0.15)

  // the new mixture pushes the smoke out
  const isNew = (phase - CHANNEL_OPENS) / (2 * Math.PI - 2 * CHANNEL_OPENS)
  if (isNew < 1) return mix(thinSmoke, pressedGas(MIXTURE, 0), Math.max(0, isNew))

  return pressedGas(MIXTURE, 1 - wayDown(ENGINE, phase))
}

// the air cools the engine by its fins
function drawFins (ctx) {
  for (const y of [-101, -95.5, -90, -84.5]) drawBox(ctx, [-44, y, 44, y + 2.8], BLOCK, 1.4)
  for (const y of [-109, -114.5]) drawBox(ctx, [-42, y, 42, y + 2.8], BLOCK, 1.4)
}

function drawTwoStroke (ctx, angle) {
  const phase = angle % (2 * Math.PI)
  const under = gas(MIXTURE, 0.15 + 0.3 * wayDown(ENGINE, phase))

  // the air is taken in and mixed with the fuel while the piston goes up
  const isIn = bottomAt(ENGINE, phase) < IN[1] && phase > Math.PI
  const isOut = topAt(ENGINE, phase) > OUT[0]
  const isUp = phase > CHANNEL_OPENS && phase < 2 * Math.PI - CHANNEL_OPENS

  drawFins(ctx)
  drawBlock(ctx)
  drawBox(ctx, [-49, -77, -20, -8], BLOCK, [5, 0, 0, 5])
  drawPipe(ctx, 1, OUT, inPipe(SMOKE, isOut))
  drawPipe(ctx, 1, IN, airToMixture(ctx, 1, isIn))

  drawInside(ctx, ENGINE, phase, { over: overAt(phase), under })
  drawShape(ctx, channel, under)
  drawHead(ctx, 15)
  if (isOut) drawFlow(ctx, wayOut, phase)
  if (isIn) drawFlow(ctx, wayIn, phase)
  if (isUp) drawFlow(ctx, wayUp, phase)

  drawCrank(ctx, ENGINE, phase)
  drawPiston(ctx, ENGINE, phase)
  drawSparkPlug(ctx, Math.cos(phase) > 0.98)
  drawInjector(ctx, INJECTOR, isIn, phase)
}

export { STROKES, drawTwoStroke }
