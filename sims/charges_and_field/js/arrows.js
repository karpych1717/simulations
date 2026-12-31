import { loadImage } from '../../common/images.js'
import { FIELD_SIZE, field } from './field.js'

const picture = loadImage('./img/arrow.png')

// the picture is 25 x 8, it turns around this point
const CX = 13
const CY = 4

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
    ctx.drawImage(picture, -CX, -CY)

    ctx.restore()
  }
}

const arrows = []
for (let i = 0; i < FIELD_SIZE; i += 25) {
  for (let j = 8; j < FIELD_SIZE; j += 25) {
    arrows.push(new Arrow(field.x + i + CX, field.y + j + CY))
  }
}

export { arrows }
