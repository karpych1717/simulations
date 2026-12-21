import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { collide, bounceOffWalls } from '../../common/collisions.js'
import { drawPauseIcon } from '../../common/pause_icon.js'

function loadImage (src) {
  const image = new window.Image()
  image.src = src
  return image
}

const grayPic = loadImage('./img/gray.png')
const violetPic = loadImage('./img/violet.png')

const BOX_WIDTH = 500
const BOX_HEIGHT = 500
const BALL_RADIUS = 25

// the box in a frame, with a margin around it; from the box to the panel,
// the copy that is not shown stays beyond the canvas border (see layout.js)
const PADDING = 10
const GAP = PADDING + 3

const box = { left: PADDING, top: PADDING, right: PADDING + BOX_WIDTH, bottom: PADDING + BOX_HEIGHT }

const inBox = (x, y) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom

function drawBox (ctx) {
  ctx.strokeStyle = 'darkCyan'
  ctx.lineWidth = 1
  ctx.strokeRect(box.left, box.top, BOX_WIDTH, BOX_HEIGHT)
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const PANEL_WIDTH = BOX_WIDTH / 4

// a part of the column right of the box, from the given point down,
// and its copy for a portrait screen: the same part of the row under
// the box, from the given point to the right
class Panel {
  constructor (from, length, drawPicture) {
    this.places = [
      { left: box.right + GAP, top: box.top + from, width: PANEL_WIDTH, height: length },
      { left: box.left + from, top: box.bottom + GAP, width: length, height: PANEL_WIDTH }
    ]

    this.drawPicture = drawPicture
  }

  contains (x, y) {
    return this.places.some(({ left, top, width, height }) =>
      x >= left && x <= left + width && y >= top && y <= top + height
    )
  }

  drawIt (ctx) {
    ctx.strokeStyle = 'darkCyan'
    ctx.lineWidth = 1

    for (const { left, top, width, height } of this.places) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(left, top, width, height)

      this.drawPicture(ctx, left + width / 2, top + height / 2)

      ctx.strokeRect(left, top, width, height)
    }
  }
}

// new balls are taken from the zone with a violet ball,
// a ball dropped outside the box disappears
const zone = new Panel(0, BOX_HEIGHT - PANEL_WIDTH, (ctx, cx, cy) =>
  ctx.drawImage(violetPic, Math.floor(cx) - BALL_RADIUS, Math.floor(cy) - BALL_RADIUS)
)

let isOnPause = false

const pauseButton = new Panel(BOX_HEIGHT - PANEL_WIDTH, PANEL_WIDTH, (ctx, cx, cy) =>
  drawPauseIcon(ctx, cx, cy, isOnPause)
)

class Ball {
  constructor (picture, r, x, y, vx, vy) {
    this.picture = picture
    this.r = r

    this.x = x
    this.y = y

    this.vx = vx
    this.vy = vy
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
    if (!inBox(this.x, this.y)) return

    this.x = clamp(this.x, box.left + this.r, box.right - this.r)
    this.y = clamp(this.y, box.top + this.r, box.bottom - this.r)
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

const cue = new Cue(grayPic, BALL_RADIUS, box.left + 250, box.top + 250, 0, 0)

const balls = [
  cue,
  new Ball(violetPic, BALL_RADIUS, box.left + 150, box.top + 250, 0, 0)
]

// the ball being dragged, it is a wall for the others
let held = null

const LANDSCAPE = [box.right + GAP + PANEL_WIDTH + PADDING, box.bottom + PADDING]
const PORTRAIT = [box.right + PADDING, box.bottom + GAP + PANEL_WIDTH + PADDING]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

makeDraggable(cvs, (event) => {
  // no ball can be over the button: outside the box they disappear
  if (pauseButton.contains(event.offsetX, event.offsetY)) {
    isOnPause = !isOnPause
    return undefined
  }

  // the top one, it is drawn last
  let ball = balls.findLast(ball => ball.isUnder(event))

  if (ball === undefined) {
    if (!zone.contains(event.offsetX, event.offsetY)) return undefined

    ball = new Ball(violetPic, BALL_RADIUS, event.offsetX, event.offsetY, 0, 0)
    balls.push(ball)
  }

  held = ball

  return {
    move: ball.startDrag(event),

    drop: () => {
      ball.drop()
      if (!inBox(ball.x, ball.y)) balls.splice(balls.indexOf(ball), 1)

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
