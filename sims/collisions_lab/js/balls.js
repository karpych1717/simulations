import { bounceOffWalls } from '../../common/collisions.js'
import { clamp, isInside } from '../../common/geometry.js'
import { loadImage } from '../../common/images.js'
import { box } from './box.js'

const grayPic = loadImage('./img/gray.png')
const violetPic = loadImage('./img/violet.png')

const BALL_RADIUS = 25

class Ball {
  constructor (x, y, picture = violetPic) {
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

// dragging the cue only aims it: let go, it flies so as to reach the pointer in
// this time
const AIM_TIME = 500 // ms

class Cue extends Ball {
  constructor (x, y) {
    super(x, y, grayPic)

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

export { Ball, Cue }
