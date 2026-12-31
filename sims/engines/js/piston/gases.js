import { CANVAS } from '../../../common/colors.js'
import { ARROW, drawArrow, mix } from '../drawing.js'

// what is in the cylinder and in the pipes: the colors, and the arrows that
// show how it flows

const AIR = '#5b93d6'
const FUEL = '#ffd75e'
const MIXTURE = '#45b8ac'
const FIRE = '#ff8f3f'
const SMOKE = '#8f8a99'

// the thicker, from 0 to 1, the brighter
const gas = (color, thickness) => mix(CANVAS, color, thickness)

const THIN = 0.35
const THICK = 0.85

const thinSmoke = gas(SMOKE, THIN)

// pressed by the piston, from 0 to 1
const pressedGas = (color, part) => gas(color, THIN + (THICK - THIN) * part)

// the stroke of the fire, the part of it from 0 to 1: what is pressed catches
// fire during the first of it, then the fire goes out into smoke
const burning = (pressed, part, catching) =>
  mix(pressed, mix(FIRE, thinSmoke, part ** 2.5), Math.min(1, part / catching))

// in a pipe it is brighter while it flows
const inPipe = (color, isFlowing) => gas(color, isFlowing ? 0.6 : 0.2)

// the injector of a petrol engine is in the pipe, at this distance from the
// middle of the cylinder: the air comes to it, and the mixture goes from it
const INJECTOR_X = 46

function airToMixture (ctx, side, isFlowing) {
  const gradient = ctx.createLinearGradient(side * INJECTOR_X, 0, side * (INJECTOR_X - 14), 0)
  gradient.addColorStop(0, inPipe(AIR, isFlowing))
  gradient.addColorStop(1, inPipe(MIXTURE, isFlowing))

  return gradient
}

// the point this far from the start of a path
function pointAlong (path, distance) {
  let left = distance

  for (let i = 1; i < path.length; i++) {
    const [fromX, fromY] = path[i - 1]
    const [toX, toY] = path[i]
    const length = Math.hypot(toX - fromX, toY - fromY)

    if (left <= length) {
      return [fromX + (toX - fromX) * left / length, fromY + (toY - fromY) * left / length]
    }
    left -= length
  }

  return path.at(-1)
}

// the arrows go along the path of a gas while it flows, by the angle of the
// crank, and are clear at the ends of the path
const ARROWS_STEP = 15
const ARROWS_SPEED = 25

function drawFlow (ctx, path, angle) {
  const length = path.slice(1).reduce((sum, [x, y], i) =>
    sum + Math.hypot(x - path[i][0], y - path[i][1]), 0)

  for (let at = angle * ARROWS_SPEED % ARROWS_STEP; at < length; at += ARROWS_STEP) {
    const [tailX, tailY] = pointAlong(path, Math.max(0, at - ARROW))
    const [headX, headY] = pointAlong(path, Math.min(length, at + ARROW))

    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, (at - ARROW) / 4, (length - at - ARROW) / 4))
    drawArrow(ctx, [(tailX + headX) / 2, (tailY + headY) / 2],
      Math.atan2(headY - tailY, headX - tailX))
    ctx.restore()
  }
}

export {
  AIR, FIRE, FUEL, INJECTOR_X, MIXTURE, SMOKE,
  airToMixture, burning, drawFlow, gas, inPipe, pressedGas, thinSmoke
}
