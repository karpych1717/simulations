import { PANEL, lineColor } from './colors.js'
import { isInside } from './geometry.js'
import { GAP } from './layout.js'

// a part of the column of the controls right of the box, and of its copy, the
// row under the box (see layout.js):
// - width: of the column;
// - from, length: where the part is along the box, down or to the right;
// - drawPicture(ctx, cx, cy): draws what is in the middle of it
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
      ctx.fillStyle = PANEL
      ctx.fillRect(x, y, width, height)

      this.drawPicture(ctx, x + width / 2, y + height / 2)

      ctx.strokeRect(x, y, width, height)
    }
  }
}

export { Panel }
