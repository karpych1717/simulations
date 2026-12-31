import { CANVAS } from '../../../common/colors.js'
import { RED } from '../colors.js'
import { drawBox, drawLine, drawShape, mix } from '../drawing.js'
import {
  AIR, INJECTOR_X, MIXTURE, SMOKE,
  airToMixture, burning, drawFlow, inPipe, pressedGas, thinSmoke
} from './gases.js'
import {
  HEAD, PIPE_END, PISTON, ROD,
  wayDown,
  drawBlock, drawCrank, drawHead, drawInjector, drawInside, drawPipe, drawPiston, drawSparkPlug
} from './parts.js'

// a cycle is two turns of the crank: the piston goes down and takes in the
// air, goes up and presses it, goes down pushed by the fire, and goes up and
// throws the smoke out
const STROKES = ['впуск', 'стиск', 'робочий хід', 'випуск']

// the valves are at this distance from the middle of the cylinder
const VALVE_X = 14
const LIFT = 7

// where the gases flow in the ports
const FLOW_Y = HEAD - 9.5
const WAY_OUT = [[VALVE_X, FLOW_Y], [PIPE_END, FLOW_Y]]

// the arrows of the air do not go over the drops of the petrol
const PETROL = {
  crank: 22,
  rod: 62,
  top: 14,
  bottom: 12,
  bowl: 0,
  wayIn: [[-PIPE_END, FLOW_Y], [-INJECTOR_X, FLOW_Y]],
  injector: {
    nozzle: [-INJECTOR_X, HEAD - 13.5],
    turn: -Math.PI / 4,
    rays: [[17, 2], [16, 4.5], [11, 7]]
  }
}

// it presses the air more, and the fuel goes to the bowl of its piston
const DIESEL = {
  crank: 22,
  rod: 62,
  top: 17,
  bottom: 12,
  bowl: 8,
  wayIn: [[-PIPE_END, FLOW_Y], [-VALVE_X, FLOW_Y]],
  injector: {
    nozzle: [0, HEAD + 1],
    turn: 0,
    rays: [[-10, 4.5], [-4.5, 8], [4.5, 8], [10, 4.5]]
  }
}

// the left port with its valve, or the right one, by the side, -1 or 1
function drawPort (ctx, side, lift, color) {
  drawPipe(ctx, side, [HEAD - 14, HEAD - 5], color)
  drawShape(ctx, [
    [side * 27, HEAD - 14], [side * 9, HEAD - 14], [side * 6.5, HEAD - 11], [side * 6.5, HEAD],
    [side * 21.5, HEAD], [side * 21.5, HEAD - 3], [side * 24, HEAD - 5], [side * 27, HEAD - 5]
  ], color)

  const x = side * VALVE_X
  const y = HEAD + lift * LIFT

  // the spring is pressed between the head and the cap of the valve
  const spring = Array.from({ length: 8 }, (_, i) =>
    [x + (i % 2 === 0 ? -3.4 : 3.4), HEAD - 21 - i / 7 * (11 - lift * LIFT)])
  drawLine(ctx, spring, ROD, 1)

  drawBox(ctx, [x - 1.1, y - 34, x + 1.1, y - 3], PISTON)
  drawBox(ctx, [x - 4.6, y - 34.5, x + 4.6, y - 32], PISTON, 0.8)
  drawShape(ctx, [
    [x - 8.5, y], [x + 8.5, y], [x + 8.5, y - 1.4], [x + 3, y - 4], [x + 1.1, y - 7.5],
    [x - 1.1, y - 7.5], [x - 3, y - 4], [x - 8.5, y - 1.4]
  ], PISTON)
}

// by the color over the piston and the one in the pipe on the left, that depends
// on whether the gas flows there
function drawEngine (ctx, engine, phase, { over, colorIn }) {
  // each valve is open during its own stroke, the first or the last one
  const isFirstTurn = phase < 2 * Math.PI
  const liftIn = isFirstTurn ? Math.max(0, Math.sin(phase)) : 0
  const liftOut = isFirstTurn ? 0 : Math.max(0, -Math.sin(phase))

  drawBlock(ctx)
  drawInside(ctx, engine, phase, { over, under: CANVAS })
  drawHead(ctx, 21)
  drawPort(ctx, -1, liftIn, colorIn(liftIn > 0))
  drawPort(ctx, 1, liftOut, inPipe(SMOKE, liftOut > 0))
  if (liftIn > 0) drawFlow(ctx, engine.wayIn, phase)
  if (liftOut > 0) drawFlow(ctx, WAY_OUT, phase)

  drawCrank(ctx, engine, phase)
  drawPiston(ctx, engine, phase)
}

// the color over the piston at the phase, from 0 to 4π; pressed(part) is the one
// of what is taken in, catching is for burning()
function overAt (engine, phase, pressed, catching) {
  const stroke = Math.floor(phase / Math.PI)
  const part = phase / Math.PI - stroke

  if (stroke === 0) return pressed(0)
  if (stroke === 1) return pressed(1 - wayDown(engine, phase))
  if (stroke === 2) return burning(pressed(1), part, catching)
  return thinSmoke
}

// the injector works while the air is taken in
function drawPetrol (ctx, angle) {
  const pressed = (part) => pressedGas(MIXTURE, part)

  drawEngine(ctx, PETROL, angle, {
    over: overAt(PETROL, angle, pressed, 0.1),
    colorIn: (isFlowing) => airToMixture(ctx, -1, isFlowing)
  })
  drawSparkPlug(ctx, Math.abs(angle - 2 * Math.PI) < 0.2)

  const isOpen = angle > 0.3 && angle < 2.5
  drawInjector(ctx, PETROL.injector, isOpen, angle)
}

// the injector is in the cylinder and works when the piston is around its
// top: the pressed air is so hot, red, that the fuel burns with no spark
function drawDiesel (ctx, angle) {
  const pressed = (part) => mix(pressedGas(AIR, part), RED, 0.7 * part ** 3)

  drawEngine(ctx, DIESEL, angle, {
    over: overAt(DIESEL, angle, pressed, 0.25),
    colorIn: (isFlowing) => inPipe(AIR, isFlowing)
  })

  const isOpen = angle > 2 * Math.PI - 0.3 && angle < 2 * Math.PI + 0.7
  drawInjector(ctx, DIESEL.injector, isOpen, angle)
}

export { STROKES, drawDiesel, drawPetrol }
