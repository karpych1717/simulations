import { textColor } from './colors.js'

const LINES = [
  // the lid with its handle
  [[-14, -9], [14, -9]],
  [[-5, -9], [-5, -14], [5, -14], [5, -9]],

  // the bin and the ribs on it
  [[-11, -9], [-9, 15], [9, 15], [11, -9]],
  [[-3, -2], [-3, 8]],
  [[3, -2], [3, 8]]
]

// a rubbish bin centered at (cx, cy), for clearing the field; it is as high as
// the pause icon
function drawBinIcon (ctx, cx, cy) {
  const x = Math.round(cx)
  const y = Math.round(cy)

  ctx.save()

  ctx.strokeStyle = textColor()
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  for (const line of LINES) {
    ctx.beginPath()
    for (const [dx, dy] of line) ctx.lineTo(x + dx, y + dy)
    ctx.stroke()
  }

  ctx.restore()
}

export { drawBinIcon }
