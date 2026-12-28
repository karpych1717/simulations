import { font } from '../../../common/font.js'
import { hasBar, splitIndex, withoutBar } from '../nature/names.js'

// the index of a name is this much smaller than its letters and this much
// lower, by their size. The charge is over the index, as in print
const INDEX_SIZE = 0.6
const INDEX_DROP = 0.3

// a name centered at the point; the bar is drawn by hand, as fonts put the
// combining one off some letters, as off ν
function fillLabel (ctx, name, x, y, size) {
  const label = withoutBar(name)
  const [letters, index, rest] = splitIndex(label)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = font(INDEX_SIZE * size)
  const indexWidth = ctx.measureText(index).width
  ctx.font = font(size)
  const lettersWidth = ctx.measureText(letters).width
  const restWidth = ctx.measureText(rest).width
  const left = x - (lettersWidth + Math.max(indexWidth, restWidth)) / 2

  ctx.fillText(letters, left + lettersWidth / 2, y)
  ctx.fillText(rest, left + lettersWidth + restWidth / 2, y)

  if (hasBar(name)) {
    const first = ctx.measureText(label[0])
    const top = y - first.actualBoundingBoxAscent - size / 8

    ctx.strokeStyle = ctx.fillStyle
    ctx.lineWidth = size / 12
    ctx.beginPath()
    ctx.moveTo(left + size / 20, top)
    ctx.lineTo(left + first.width - size / 20, top)
    ctx.stroke()
  }

  if (index === '') return

  ctx.font = font(INDEX_SIZE * size)
  ctx.fillText(index, left + lettersWidth + indexWidth / 2, y + INDEX_DROP * size)
}

export { fillLabel }
