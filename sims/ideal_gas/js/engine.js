import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { bounceOffWalls } from '../../common/collisions.js'
import { loadImage } from '../../common/images.js'

const BOX_WIDTH = 500
const BOX_HEIGHT = 500
const INFO_WIDTH = 500

const { ctx: boxCTX } = setupCanvas('boxCanvas', BOX_WIDTH, BOX_HEIGHT)
const { ctx: infoCTX } = setupCanvas('infoCanvas', INFO_WIDTH, BOX_HEIGHT)

const box = { x: 0, y: 0, width: BOX_WIDTH, height: BOX_HEIGHT }

// px/ms², downwards
const GRAV = 0.0003

const ballPic = loadImage('./img/ball.png')

const BALL_RADIUS = 5

// the balls do not interact, every one flies on its own
function createBall () {
  const x = BALL_RADIUS + Math.random() * (BOX_WIDTH - 2 * BALL_RADIUS)
  const y = BALL_RADIUS + Math.random() * (BOX_HEIGHT - 2 * BALL_RADIUS)

  return {
    x,
    y,
    vx: (Math.floor(Math.random() * 11) - 5) / 50,
    vy: 0,
    r: BALL_RADIUS,

    // the ball starts with no vertical speed, so it starts
    // at the highest point of its flight, the smallest y
    apexY: y
  }
}

const AMOUNT = 10000
const balls = Array.from({ length: AMOUNT }, createBall)

const DRAW_EVERY = 100

function fly (ball, dt) {
  ball.vy += GRAV * dt

  // the height from the energy conservation, so the error does not build up
  ball.y = ball.apexY + ball.vy ** 2 / 2 / GRAV

  ball.x += ball.vx * dt

  bounceOffWalls(ball, box)
}

// the height histogram: the box is cut into horizontal bands,
// a bar shows the number of balls in its band over the last frames
const BANDS = 20
const BAND_HEIGHT = BOX_HEIGHT / BANDS
const FRAMES = 10

// ball counts in the bands, one array per frame, the newest first
const history = []

function countBands () {
  const counts = new Array(BANDS).fill(0)

  for (const ball of balls) {
    // band k holds k * BAND_HEIGHT < y <= (k + 1) * BAND_HEIGHT
    const band = Math.ceil(ball.y / BAND_HEIGHT) - 1

    if (band >= 0 && band < BANDS) counts[band]++
  }

  history.unshift(counts)
  if (history.length > FRAMES) history.pop()
}

function drawBands () {
  const sums = new Array(BANDS).fill(0)

  for (const counts of history) {
    counts.forEach((count, band) => { sums[band] += count })
  }

  const max = Math.max(1, ...sums)

  // on the dark canvas background, in the dim blue of the site
  infoCTX.clearRect(0, 0, INFO_WIDTH, BOX_HEIGHT)

  infoCTX.fillStyle = '#3e4966'
  sums.forEach((sum, band) => {
    infoCTX.fillRect(0, band * BAND_HEIGHT, INFO_WIDTH * sum / max, BAND_HEIGHT)
  })
}

animate((dt) => {
  for (const ball of balls) {
    fly(ball, dt)
  }

  boxCTX.clearRect(0, 0, BOX_WIDTH, BOX_HEIGHT)

  // whole pixels, so the picture is not blurred
  for (let i = DRAW_EVERY - 1; i < AMOUNT; i += DRAW_EVERY) {
    const { x, y } = balls[i]
    boxCTX.drawImage(ballPic, Math.round(x) - BALL_RADIUS, Math.round(y) - BALL_RADIUS)
  }

  countBands()
  drawBands()
})
