import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { Ball, Cue } from './balls.js'
import { box, drawBox } from './box.js'
import { moveBalls } from './motion.js'
import { LANDSCAPE, PORTRAIT, clearButton, makePauseButton, zone } from './panels.js'

const cue = new Cue(box.x + 250, box.y + 250)

const balls = [
  cue,
  new Ball(box.x + 150, box.y + 250)
]

let held = null // the ball under the pointer
let isOnPause = false

const pauseButton = makePauseButton(() => isOnPause)

// only the cue stays and flies on: there is no other in the zone. If it got
// out of the box, it is back in the middle at rest
function clearBox () {
  balls.splice(0, balls.length, cue)

  if (!cue.inBox()) {
    Object.assign(cue, { x: box.x + 250, y: box.y + 250, vx: 0, vy: 0 })
  }
}

function grab (event) {
  // no ball can be over the buttons: outside the box they disappear
  if (pauseButton.isUnder(event)) {
    isOnPause = !isOnPause
    return undefined
  }
  if (clearButton.isUnder(event)) {
    clearBox()
    return undefined
  }

  // the top one, it is drawn last
  let ball = balls.findLast(ball => ball.isUnder(event))

  if (ball === undefined) {
    if (!zone.isUnder(event)) return undefined

    ball = new Ball(event.offsetX, event.offsetY)
    balls.push(ball)
  }

  held = ball

  return {
    move: ball.startDrag(event),

    // outside the box it disappears
    drop: () => {
      ball.drop()
      if (!ball.inBox()) balls.splice(balls.indexOf(ball), 1)

      held = null
    }
  }
}

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

makeDraggable(cvs, grab)

animate((dt) => {
  if (!isOnPause) moveBalls(balls, held, dt)

  ctx.clearRect(0, 0, cvs.width, cvs.height)

  drawBox(ctx)
  zone.drawIt(ctx)
  pauseButton.drawIt(ctx)
  clearButton.drawIt(ctx)

  for (const ball of balls) {
    ball.drawIt(ctx)
  }

  cue.drawAim(ctx)
})
