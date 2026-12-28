import { lineColor } from './colors.js'
import { isInside } from './geometry.js'
import { GAP } from './layout.js'

// a part of the controls: of the column right of the box, this wide, from
// the given point of the box down, and of its copy for a portrait screen,
// the same part of the row under the box, from the given point to the right
// (see layout.js). It has a picture drawn around its middle
class Panel {
  constructor ({ box, width, from, length, drawPicture }) {
    this.places = [
      { x: box.x + box.width + GAP, y: box.y + from, width, height: length },
      { x: box.x + from, y: box.y + box.height + GAP, width: length, height: width }
    ]

    this.drawPicture = drawPicture
  }

  isUnder ({ offsetX, offsetY }) {
    return this.places.some(place => isInside(place, offsetX, offsetY))
  }

  drawIt (ctx) {
    ctx.strokeStyle = lineColor()
    ctx.lineWidth = 1

    for (const { x, y, width, height } of this.places) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(x, y, width, height)

      this.drawPicture(ctx, x + width / 2, y + height / 2)

      ctx.strokeRect(x, y, width, height)
    }
  }
}

export { Panel }
