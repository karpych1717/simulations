// a 60 x 60 icon centered at (cx, cy): start while paused, pause while running
const COLOR = '#95b0e0' // the site text color

function drawPauseIcon (ctx, cx, cy, isOnPause) {
  const x = Math.round(cx) - 30
  const y = Math.round(cy) - 30

  ctx.fillStyle = COLOR

  if (isOnPause) {
    ctx.beginPath()
    ctx.moveTo(x + 15, y + 15)
    ctx.lineTo(x + 15, y + 45)
    ctx.lineTo(x + 45, y + 30)
    ctx.fill()
  } else {
    ctx.fillRect(x + 12, y + 15, 12, 30)
    ctx.fillRect(x + 36, y + 15, 12, 30)
  }
}

export { drawPauseIcon }
