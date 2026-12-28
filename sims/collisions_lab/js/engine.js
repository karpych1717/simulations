import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { bounceOffWalls, collide } from '../../common/collisions.js'
import { lineColor } from '../../common/colors.js'
import { clamp, isInside } from '../../common/geometry.js'
import { loadImage } from '../../common/images.js'
import { GAP, PADDING, fitToScreen } from '../../common/layout.js'
import { Panel } from '../../common/panel.js'
import { drawPauseIcon } from '../../common/pause_icon.js'
import { makeDraggable } from '../../common/pointer.js'

const grayPic = loadImage('./img/gray.png')
const violetPic = loadImage('./img/violet.png')

const BOX_SIZE = 500
const BALL_RADIUS = 25

const box = { x: PADDING, y: PADDING, width: BOX_SIZE, height: BOX_SIZE }

function drawBox (ctx) {
  ctx.strokeStyle = lineColor()
  ctx.lineWidth = 1
  ctx.strokeRect(PADDING, PADDING, BOX_SIZE, BOX_SIZE)
}

// new balls are taken from the zone with a violet ball, a ball dropped
// outside the box disappears; the pause button is a square after the zone
const PANEL_WIDTH = BOX_SIZE / 4
const ZONE_LENGTH = BOX_SIZE - PANEL_WIDTH

const zone = new Panel({
  box,
  width: PANEL_WIDTH,
  from: 0,
  length: ZONE_LENGTH,
  drawPicture: (ctx, cx, cy) =>
    ctx.drawImage(violetPic, Math.floor(cx) - BALL_RADIUS, Math.floor(cy) - BALL_RADIUS)
})

let isOnPause = false

const pauseButton = new Panel({
  box,
  width: PANEL_WIDTH,
  from: ZONE_LENGTH,
  length: PANEL_WIDTH,
  drawPicture: (ctx, cx, cy) => drawPauseIcon(ctx, cx, cy, isOnPause)
})

class Ball {
  constructor (picture, x, y) {
    this.picture = picture
    this.r = BALL_RADIUS

    this.x = x
    this.y = y

    this.vx = 0
    this.vy = 0
  }

  inBox () {
    return isInside(box, this.x, this.y)
  }

  isUnder (event) {
    return Math.hypot(event.offsetX - this.x, event.offsetY - this.y) <= this.r
  }

  fly (dt) {
    bounceOffWalls(this, box)

    this.x += dt * this.vx
    this.y += dt * this.vy
  }

  // a grabbed ball stops and follows the pointer;
  // returns the handler of the pointer moves
  startDrag (event) {
    this.vx = 0
    this.vy = 0

    const shiftX = this.x - event.offsetX
    const shiftY = this.y - event.offsetY

    return (event) => {
      this.x = event.offsetX + shiftX
      this.y = event.offsetY + shiftY
    }
  }

  // dropped with the center in the box, the ball is moved off the walls
  drop () {
    if (!this.inBox()) return

    this.x = clamp(this.x, box.x + this.r, box.x + box.width - this.r)
    this.y = clamp(this.y, box.y + this.r, box.y + box.height - this.r)
  }

  drawIt (ctx) {
    ctx.drawImage(this.picture, Math.floor(this.x - this.r), Math.floor(this.y - this.r))
  }
}

// dragging the cue only aims it: it gets the velocity to reach
// the pointer in this time and goes once released
const AIM_TIME = 500 // ms

class Cue extends Ball {
  constructor (...args) {
    super(...args)

    // the pointer while aiming, null otherwise
    this.aim = null
  }

  startDrag (event) {
    const aimAt = (event) => {
      this.aim = { x: event.offsetX, y: event.offsetY }

      this.vx = (this.aim.x - this.x) / AIM_TIME
      this.vy = (this.aim.y - this.y) / AIM_TIME
    }

    aimAt(event)
    return aimAt
  }

  drop () {
    this.aim = null
  }

  drawAim (ctx) {
    // golden, it stands out on the dark box, the gray cue and the violet balls
    ctx.strokeStyle = '#ffd23f'
    ctx.fillStyle = '#ffd23f'
    ctx.lineWidth = 2

    if (this.aim !== null) {
      ctx.beginPath()
      ctx.moveTo(this.x, this.y)
      ctx.lineTo(this.aim.x, this.aim.y)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(this.aim.x, this.aim.y, 8, 0, 2 * Math.PI)
      ctx.fill()
    }

    ctx.beginPath()
    ctx.arc(this.x, this.y, 4, 0, 2 * Math.PI)
    ctx.fill()
  }
}

const cue = new Cue(grayPic, box.x + 250, box.y + 250)

const balls = [
  cue,
  new Ball(violetPic, box.x + 150, box.y + 250)
]

// the ball being dragged, it is a wall for the others
let held = null

const SIZE = PADDING + BOX_SIZE + PADDING
const SIZE_WITH_PANEL = PADDING + BOX_SIZE + GAP + PANEL_WIDTH + PADDING

const LANDSCAPE = [SIZE_WITH_PANEL, SIZE]
const PORTRAIT = [SIZE, SIZE_WITH_PANEL]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

makeDraggable(cvs, (event) => {
  // no ball can be over the button: outside the box they disappear
  if (pauseButton.isUnder(event)) {
    isOnPause = !isOnPause
    return undefined
  }

  // the top one, it is drawn last
  let ball = balls.findLast(ball => ball.isUnder(event))

  if (ball === undefined) {
    if (!zone.isUnder(event)) return undefined

    ball = new Ball(violetPic, event.offsetX, event.offsetY)
    balls.push(ball)
  }

  held = ball

  return {
    move: ball.startDrag(event),

    drop: () => {
      ball.drop()
      if (!ball.inBox()) balls.splice(balls.indexOf(ball), 1)

      held = null
    }
  }
})

// every frame is cut into steps, so a fast ball
// does not go deep into another one or through it
const SUBSTEPS = 4

animate((dt) => {
  if (!isOnPause) {
    for (let step = 0; step < SUBSTEPS; step++) {
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          collide(balls[i], balls[j], balls[i] === held, balls[j] === held)
        }
      }

      for (const ball of balls) {
        if (ball !== held) ball.fly(dt / SUBSTEPS)
      }
    }
  }

  ctx.clearRect(0, 0, cvs.width, cvs.height)

  drawBox(ctx)
  zone.drawIt(ctx)
  pauseButton.drawIt(ctx)

  for (const ball of balls) {
    ball.drawIt(ctx)
  }

  cue.drawAim(ctx)
})
