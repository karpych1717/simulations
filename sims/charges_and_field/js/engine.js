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

const pictures = {
  negativeSmall: loadImage('./img/negative_small.png'),
  negativeBig: loadImage('./img/negative_big.png'),
  positiveSmall: loadImage('./img/positive_small.png'),
  positiveBig: loadImage('./img/positive_big.png'),
  arrow: loadImage('./img/arrow.png')
}

class Rectangle {
  constructor (x, y, width, height, backColor = '#161935', borderColor = 'darkCyan') {
    this.left = x
    this.top = y
    this.right = x + width
    this.bottom = y + height

    this.width = width
    this.height = height

    this.backColor = backColor
    this.borderColor = borderColor
  }

  contains (x, y) {
    return x >= this.left && x <= this.right && y >= this.top && y <= this.bottom
  }

  drawIt (ctx) {
    ctx.fillStyle = this.backColor
    ctx.fillRect(this.left, this.top, this.width, this.height)

    ctx.strokeStyle = this.borderColor
    ctx.strokeRect(this.left, this.top, this.width, this.height)
  }
}

const FIELD_SIZE = 500
// four ball boxes and the pause button fit the field height
const PALETTE_SIZE = FIELD_SIZE / 5
const PADDING = 10
// from the field to the palette, the copy that is not shown
// stays beyond the canvas border (see layout.js)
const GAP = PADDING + 3

const field = new Rectangle(PADDING, PADDING, FIELD_SIZE, FIELD_SIZE)

// across from the field: the palette column, or its copy, the row
const PALETTE_FROM = PADDING + FIELD_SIZE + GAP

class ChargedBall {
  constructor (x, y, { r, charge, mobile }) {
    this.x = x
    this.y = y
    this.r = r

    this.vx = 0
    this.vy = 0

    this.fx = 0
    this.fy = 0

    this.charge = charge
    this.mobile = mobile

    const sign = charge > 0 ? 'positive' : 'negative'
    this.picture = pictures[sign + (mobile ? 'Small' : 'Big')]
  }

  inField () {
    return field.contains(this.x, this.y)
  }

  drawIt (ctx) {
    ctx.drawImage(this.picture, Math.floor(this.x) - this.r, Math.floor(this.y) - this.r)
  }
}

const PALETTE_BACK = 'rgba(255, 255, 255, 0.08)'

// the i-th box of the palette: in the column right of the field, and in its
// copy for a portrait screen, the row under the field (see layout.js)
const paletteBoxes = (i) => [
  new Rectangle(PALETTE_FROM, PADDING + i * PALETTE_SIZE, PALETTE_SIZE, PALETTE_SIZE, PALETTE_BACK),
  new Rectangle(PADDING + i * PALETTE_SIZE, PALETTE_FROM, PALETTE_SIZE, PALETTE_SIZE, PALETTE_BACK)
]

const KINDS = [
  { r: 20, charge: -1, mobile: false },
  { r: 20, charge: 1, mobile: false },
  { r: 10, charge: -1, mobile: true },
  { r: 10, charge: 1, mobile: true }
]

// the balls to drag into the field
const palette = KINDS.flatMap((kind, i) => paletteBoxes(i).map(box => {
  const sample = new ChargedBall(box.left + PALETTE_SIZE / 2, box.top + PALETTE_SIZE / 2, kind)

  return { ...kind, box, sample }
}))

let isOnPause = false

const pauseButton = {
  boxes: paletteBoxes(KINDS.length),

  contains (x, y) {
    return this.boxes.some(box => box.contains(x, y))
  },

  drawIt (ctx) {
    for (const box of this.boxes) {
      box.drawIt(ctx)
      drawPauseIcon(ctx, box.left + PALETTE_SIZE / 2, box.top + PALETTE_SIZE / 2, isOnPause)
    }
  }
}

// the arrow picture is 25 x 8, it turns around this point
const ARROW_CX = 13
const ARROW_CY = 4

class Arrow {
  constructor (x, y) {
    // the turning point on the canvas
    this.x = x
    this.y = y

    this.angle = 0
    this.opacity = 0
  }

  // the field direction, a weak field makes the arrow transparent
  countField (balls) {
    let ex = 0
    let ey = 0

    for (const ball of balls) {
      if (!ball.inField()) continue

      const dx = this.x - ball.x
      const dy = this.y - ball.y
      const k = ball.charge / Math.hypot(dx, dy) ** 3

      ex += k * dx
      ey += k * dy
    }

    this.angle = Math.atan2(ey, ex)
    this.opacity = 1 - Math.exp(-1000 * (Math.abs(ex) + Math.abs(ey)))
  }

  drawIt (ctx) {
    ctx.save()

    ctx.globalAlpha = this.opacity
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    ctx.drawImage(pictures.arrow, -ARROW_CX, -ARROW_CY)

    ctx.restore()
  }
}

const balls = []

const arrows = []
for (let i = 0; i < FIELD_SIZE; i += 25) {
  for (let j = 8; j < FIELD_SIZE; j += 25) {
    arrows.push(new Arrow(PADDING + i + ARROW_CX, PADDING + j + ARROW_CY))
  }
}

let held = null

// fixed and dragged balls are walls for the others
const isHeld = (ball) => !ball.mobile || ball === held

// Coulomb forces, counted once for every pair: balls outside
// the field neither feel the force nor make it
function countForces () {
  for (const ball of balls) {
    ball.fx = 0
    ball.fy = 0
  }

  for (let i = 0; i < balls.length; i++) {
    const a = balls[i]
    if (!a.inField()) continue

    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j]
      if (!b.inField()) continue
      if (!a.mobile && !b.mobile) continue

      const dx = a.x - b.x
      const dy = a.y - b.y
      const distance = Math.hypot(dx, dy)

      // balls that overlap do not act on each other, the collision
      // pushes them apart: the force stays finite
      if (distance < a.r + b.r) continue

      const k = a.charge * b.charge / distance ** 3

      a.fx += k * dx
      a.fy += k * dy

      b.fx -= k * dx
      b.fy -= k * dy
    }
  }
}

function collideAll () {
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      collide(balls[i], balls[j], isHeld(balls[i]), isHeld(balls[j]))
    }
  }
}

function kick (ball, dt) {
  ball.vx += dt * ball.fx
  ball.vy += dt * ball.fy
}

function drift (ball, dt) {
  ball.x += dt * ball.vx
  ball.y += dt * ball.vy
}

// velocity Verlet: half a step of velocity, a step of position,
// the forces at the new positions, the other half step of velocity;
// the forces must be counted for the current positions before the call
function simulate (dt) {
  const moving = balls.filter(ball => !isHeld(ball))

  for (const ball of moving) {
    kick(ball, dt / 2)
    drift(ball, dt)
  }

  countForces()

  for (const ball of moving) {
    kick(ball, dt / 2)
    bounceOffWalls(ball, field)
  }

  collideAll()
}

// a ball is taken from the field or a new one from the palette;
// dropped outside the field, it disappears
function grab (event) {
  const x = event.offsetX
  const y = event.offsetY

  // no ball can be over the button: outside the field they disappear
  if (pauseButton.contains(x, y)) {
    isOnPause = !isOnPause
    return undefined
  }

  let ball = balls.findLast(ball => Math.hypot(ball.x - x, ball.y - y) < ball.r)

  if (ball !== undefined) {
    // to the top of the list, so it is drawn over the others
    balls.splice(balls.indexOf(ball), 1)
    balls.push(ball)

    ball.vx = 0
    ball.vy = 0
  } else {
    const kind = palette.find(kind => kind.box.contains(x, y))
    if (kind === undefined) return undefined

    ball = new ChargedBall(x, y, kind)
    balls.push(ball)
  }

  held = ball

  const shiftX = ball.x - x
  const shiftY = ball.y - y

  return {
    move (event) {
      ball.x = event.offsetX + shiftX
      ball.y = event.offsetY + shiftY
    },

    drop (event) {
      this.move(event)

      if (!ball.inField()) balls.splice(balls.indexOf(ball), 1)
      held = null
    }
  }
}

const LANDSCAPE = [PALETTE_FROM + PALETTE_SIZE + PADDING, PADDING + FIELD_SIZE + PADDING]
const PORTRAIT = [PADDING + FIELD_SIZE + PADDING, PALETTE_FROM + PALETTE_SIZE + PADDING]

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
    countForces()

    for (let i = 0; i < SUBSTEPS; i++) {
      simulate(TIME_SCALE * dt / SUBSTEPS)
    }
  }

  // the arrows follow the dragged balls on pause too
  for (const arrow of arrows) {
    arrow.countField(balls)
  }

  // a dragged ball can be over the margins, outside the boxes
  ctx.clearRect(0, 0, cvs.width, cvs.height)

  for (const obj of [field, ...palette.flatMap(kind => [kind.box, kind.sample]), pauseButton, ...arrows, ...balls]) {
    obj.drawIt(ctx)
  }
})
