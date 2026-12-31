import { CANVAS } from '../../../common/colors.js'
import { DARK_STEEL, LIGHT_STEEL, STEEL } from '../colors.js'
import { drawBox, drawDisc, drawLine, drawShape, mix } from '../drawing.js'
import { FUEL } from './gases.js'

// what the piston engines are made of. All is in millimeters from the axle,
// y goes down; the phase is the angle of the crank from its top position,
// counterclockwise

const BLOCK = DARK_STEEL
const LINER = '#6c779b'
const CRANK = STEEL
const ROD = LIGHT_STEEL
const PISTON = '#c3cce0'

// inside the cylinder and the crankcase, the bottom of the head
const HALF_BORE = 26
const WALL = 9
const CASE = 33
const HEAD = -104

// where the pipes end
const PIPE_END = 80

// an engine is its sizes:
// - crank: the radius;
// - rod: the length;
// - top, bottom: of the piston, from the pin of the rod;
// - bowl: the depth of the one in the piston
const pinAt = ({ crank, rod }, phase) =>
  -crank * Math.cos(phase) - Math.sqrt(rod ** 2 - (crank * Math.sin(phase)) ** 2)

const topAt = (engine, phase) => pinAt(engine, phase) - engine.top
const bottomAt = (engine, phase) => pinAt(engine, phase) + engine.bottom

// how far the piston is on its way down, from 0 to 1
const wayDown = (engine, phase) =>
  (pinAt(engine, phase) + engine.crank + engine.rod) / (2 * engine.crank)

// the cylinder with its lighter liner gets wider to the round crankcase
function drawBlock (ctx) {
  const side = HALF_BORE + WALL

  drawBox(ctx, [-side, HEAD, side, -40], BLOCK)
  drawShape(ctx, [[-side, -46], [side, -46], [CASE + 6, 0], [-CASE - 6, 0]], BLOCK)
  drawDisc(ctx, [0, 0], CASE + 6, BLOCK)
  drawBox(ctx, [-HALF_BORE - 2, HEAD, HALF_BORE + 2, -22], LINER)
}

// with a thin gap over the block
function drawHead (ctx, height) {
  const side = HALF_BORE + WALL + 2

  drawBox(ctx, [-side, HEAD - height, side, HEAD], BLOCK, [5, 5, 0, 0])
  drawBox(ctx, [-side, HEAD - 0.5, side, HEAD + 0.5], CANVAS)
}

// from the cylinder to the side, -1 or 1, with a flange on its end
function drawPipe (ctx, side, [top, bottom], color) {
  const box = (from, to, top, bottom, color, radius) => {
    const [left, right] = side > 0 ? [from, to] : [-to, -from]
    drawBox(ctx, [left, top, right, bottom], color, radius)
  }

  box(HALF_BORE + WALL - 1, PIPE_END, top - 3.2, bottom + 3.2, BLOCK)
  box(PIPE_END - 4, PIPE_END, top - 5.5, bottom + 5.5, LINER, 1.2)
  box(HALF_BORE, PIPE_END + 0.1, top, bottom, color)
}

// over and under the piston, by the colors
function drawInside (ctx, engine, phase, { over, under }) {
  drawDisc(ctx, [0, 0], CASE, under)
  drawBox(ctx, [-HALF_BORE, HEAD, HALF_BORE, -15], under)
  drawBox(ctx, [-HALF_BORE, HEAD, HALF_BORE, topAt(engine, phase) + engine.bowl], over)
}

function drawCrank (ctx, { crank }, phase) {
  ctx.save()
  ctx.rotate(-phase)

  ctx.fillStyle = CRANK
  ctx.beginPath()
  ctx.arc(0, 0, 26.5, 0.3, Math.PI - 0.3)
  ctx.quadraticCurveTo(-13, 0, -8, -crank)
  ctx.lineTo(8, -crank)
  ctx.quadraticCurveTo(13, 0, 26.5 * Math.cos(0.3), 26.5 * Math.sin(0.3))
  ctx.fill()

  drawDisc(ctx, [0, 0], 7, LINER)
  drawDisc(ctx, [0, 0], 4.5, BLOCK)

  ctx.restore()
}

// the piston is cut, so the rod is seen in it
function drawPiston (ctx, engine, phase) {
  const pin = pinAt(engine, phase)
  const top = topAt(engine, phase)
  const bottom = bottomAt(engine, phase)
  const side = HALF_BORE - 0.4

  drawShape(ctx, [
    [-side + 1, top], [-12, top], [-8, top + engine.bowl],
    [8, top + engine.bowl], [12, top], [side - 1, top], [side, top + 1],
    [side, bottom], [side - 5, bottom], [side - 7, pin - 2], [side - 10, pin - 4],
    [10 - side, pin - 4], [7 - side, pin - 2], [5 - side, bottom], [-side, bottom],
    [-side, top + 1]
  ], PISTON)
  for (const y of [top + 2.6, top + 5.4, top + 8.2]) {
    drawBox(ctx, [-side, y, -side + 3.6, y + 1.2], BLOCK)
    drawBox(ctx, [side - 3.6, y, side, y + 1.2], BLOCK)
  }

  drawRod(ctx, engine, phase)
}

// from the pin of the crank, up
function drawRod (ctx, { crank, rod }, phase) {
  ctx.save()
  ctx.translate(-crank * Math.sin(phase), -crank * Math.cos(phase))
  ctx.rotate(Math.asin(crank * Math.sin(phase) / rod))

  drawShape(ctx, [[-5.5, 0], [5.5, 0], [3.2, -rod], [-3.2, -rod]], ROD)
  drawLine(ctx, [[0, -14], [0, 11 - rod]], CRANK, 2.4)

  for (const [y, radius] of [[0, 8.5], [-rod, 6]]) {
    drawDisc(ctx, [0, y], radius, ROD)
    drawDisc(ctx, [0, y], radius - 2.6, PISTON)
    drawDisc(ctx, [0, y], radius - 3.8, BLOCK)
  }

  ctx.restore()
}

const star = Array.from({ length: 12 }, (_, i) => {
  const radius = i % 2 === 0 ? 7 : 2.8
  return [radius * Math.sin(i * Math.PI / 6), HEAD + 2.4 - radius * Math.cos(i * Math.PI / 6)]
})

function drawSparkPlug (ctx, isFiring) {
  drawBox(ctx, [-1.3, HEAD - 38, 1.3, HEAD - 30], ROD, 0.6)
  drawBox(ctx, [-2.7, HEAD - 34, 2.7, HEAD - 18], PISTON, 1)
  for (const y of [HEAD - 31.5, HEAD - 29, HEAD - 26.5]) drawBox(ctx, [-2.7, y, 2.7, y + 0.8], ROD)
  drawBox(ctx, [-4.6, HEAD - 21, 4.6, HEAD - 15.5], ROD, 1)
  drawBox(ctx, [-3, HEAD - 15.5, 3, HEAD + 0.5], ROD)
  for (let y = HEAD - 13; y < HEAD; y += 2.6) drawBox(ctx, [-3, y, 3, y + 0.8], CRANK)
  drawLine(ctx, [[0, HEAD], [0, HEAD + 1.2]], PISTON, 1.2)
  drawLine(ctx, [[2.4, HEAD], [2.4, HEAD + 3.8], [0, HEAD + 3.8]], PISTON, 1)

  if (isFiring) drawShape(ctx, star, '#fff3cf')
}

const DROPS = 4 // on their way along a ray
const DROPS_SPEED = 1.5 // ways in a radian

// an injector:
// - nozzle: the point;
// - turn: clockwise from pointing down;
// - rays: where the drops fly to from the nozzle
function drawInjector (ctx, { nozzle, turn, rays }, isOpen, angle) {
  ctx.save()
  ctx.translate(...nozzle)

  if (isOpen) {
    for (const [toX, toY] of rays) {
      for (let i = 0; i < DROPS; i++) {
        const part = (angle * DROPS_SPEED + i / DROPS) % 1
        drawDisc(ctx, [toX * part, toY * part], 0.7 + 0.6 * part, FUEL)
      }
    }
  }

  ctx.rotate(turn)
  drawDisc(ctx, [0, -31], 5.2, ROD)
  drawDisc(ctx, [0, -31], 3.6, FUEL)
  drawBox(ctx, [-2.6, -27.5, 2.6, -21], ROD)
  drawBox(ctx, [-4, -22, 4, -11], PISTON, 1.2)
  drawBox(ctx, [-5.2, -20, 5.2, -14.5], LINER, 1.2)
  drawShape(ctx, [[-4, -11.5], [4, -11.5], [1.7, -7], [1.7, 0], [-1.7, 0], [-1.7, -7]], PISTON)
  drawLine(ctx, [[0, -29], [0, -0.8]], isOpen ? FUEL : mix(BLOCK, FUEL, 0.25), 1.6)

  ctx.restore()
}

export {
  BLOCK, HEAD, PIPE_END, PISTON, ROD,
  bottomAt, topAt, wayDown,
  drawBlock, drawCrank, drawHead, drawInjector, drawInside, drawPipe, drawPiston, drawSparkPlug
}
