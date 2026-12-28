import { textColor } from '../../common/colors.js'

// the pictures of the buttons, drawn around the center (cx, cy)

// a sum of random harmonics; the phases differ, so the harmonics
// do not all cross at one point
const HARMONICS = [
  { periods: 1, amplitude: 13, phase: 0.8, color: '#ff5a5a' },
  { periods: 2, amplitude: 9, phase: 2.4, color: '#ffd23f' },
  { periods: 3, amplitude: 5, phase: 4.2, color: '#5ad27a' }
]

// from the center to the ends of the lines, px
const HALF_LENGTH = 18

function drawHarmonics (ctx, cx, cy) {
  ctx.lineWidth = 3

  for (const { periods, amplitude, phase, color } of HARMONICS) {
    ctx.strokeStyle = color
    ctx.beginPath()

    for (let x = 0; x <= 2 * HALF_LENGTH; x++) {
      const angle = 2 * Math.PI * periods * x / (2 * HALF_LENGTH) + phase
      ctx.lineTo(cx - HALF_LENGTH + x, cy - amplitude * Math.sin(angle))
    }

    ctx.stroke()
  }
}

// in the green of the harmonics: it suits the cyan points and frames best
function drawFlatLine (ctx, cx, cy) {
  ctx.strokeStyle = HARMONICS[2].color
  ctx.lineWidth = 4

  ctx.beginPath()
  ctx.moveTo(cx - HALF_LENGTH, cy)
  ctx.lineTo(cx + HALF_LENGTH, cy)
  ctx.stroke()
}

// as for reloading, in the color of the button texts
function drawCircularArrow (ctx, cx, cy) {
  const r = 15
  // clockwise from the right of the top round to its left, a gap at the top
  const start = -Math.PI / 2 + 0.5
  const end = start + 2 * Math.PI - 1

  ctx.strokeStyle = textColor()
  ctx.fillStyle = textColor()
  ctx.lineWidth = 4

  ctx.beginPath()
  ctx.arc(cx, cy, r, start, end)
  ctx.stroke()

  // the head at the end, pointing along the arc
  const px = cx + r * Math.cos(end)
  const py = cy + r * Math.sin(end)
  const tx = -Math.sin(end)
  const ty = Math.cos(end)

  ctx.beginPath()
  ctx.moveTo(px + 9 * tx, py + 9 * ty)
  ctx.lineTo(px + 8 * ty, py - 8 * tx)
  ctx.lineTo(px - 8 * ty, py + 8 * tx)
  ctx.fill()
}

export { drawCircularArrow, drawFlatLine, drawHarmonics }
