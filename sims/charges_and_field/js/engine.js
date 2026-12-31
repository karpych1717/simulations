import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { arrows } from './arrows.js'
import { ChargedBall } from './balls.js'
import { drawField } from './field.js'
import { countForces, simulate } from './forces.js'
import { LANDSCAPE, PORTRAIT, clearButton, makePauseButton, palette } from './panels.js'

const balls = []
let held = null // the ball under the pointer
let isOnPause = false

const pauseButton = makePauseButton(() => isOnPause)

// a ball of the field goes to the top of the list, so it is drawn over
// the others
function takeBall (ball) {
  balls.splice(balls.indexOf(ball), 1)
  balls.push(ball)

  ball.vx = 0
  ball.vy = 0

  return ball
}

function addBall (x, y, kind) {
  const ball = new ChargedBall(x, y, kind)
  balls.push(ball)

  return ball
}

// a ball is taken from the field or a new one from the palette;
// dropped outside the field, it disappears
function grab (event) {
  const x = event.offsetX
  const y = event.offsetY

  // no ball can be over the buttons: outside the field they disappear
  if (pauseButton.isUnder(event)) {
    isOnPause = !isOnPause
    return undefined
  }
  if (clearButton.isUnder(event)) {
    balls.length = 0
    return undefined
  }

  const touched = balls.findLast(ball => Math.hypot(ball.x - x, ball.y - y) < ball.r)
  const chosen = palette.find(({ panel }) => panel.isUnder(event))
  if (touched === undefined && chosen === undefined) return undefined

  const ball = touched ? takeBall(touched) : addBall(x, y, chosen.kind)
  held = ball

  const shiftX = ball.x - x
  const shiftY = ball.y - y

  return {
    move (event) {
      ball.x = event.offsetX + shiftX
      ball.y = event.offsetY + shiftY
    },

    drop () {
      if (!ball.inField()) balls.splice(balls.indexOf(ball), 1)
      held = null
    }
  }
}

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

makeDraggable(cvs, grab)

// the simulation runs twice as fast as the real time,
// in small steps for accuracy
const TIME_SCALE = 2
const SUBSTEPS = 30

animate((dt) => {
  if (!isOnPause) {
    // the balls could be dragged since the last frame
    countForces(balls)

    for (let i = 0; i < SUBSTEPS; i++) {
      simulate(balls, held, TIME_SCALE * dt / SUBSTEPS)
    }
  }

  // the arrows follow the dragged balls on pause too
  for (const arrow of arrows) {
    arrow.countField(balls)
  }

  // a dragged ball can be over the margins, outside the boxes
  ctx.clearRect(0, 0, cvs.width, cvs.height)

  drawField(ctx)

  const panels = palette.map(({ panel }) => panel)
  for (const obj of [...panels, pauseButton, clearButton, ...arrows, ...balls]) {
    obj.drawIt(ctx)
  }
})
