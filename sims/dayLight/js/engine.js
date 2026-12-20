import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { makeDraggable } from '../../common/pointer.js'
import { Slider, grabSlider } from '../../common/slider.js'

function loadImage (src) {
  const image = new window.Image()
  image.src = src
  return image
}

const sunPic = loadImage('./img/theSun.png')
const dayPic = loadImage('./img/day.png')
const nightPic = loadImage('./img/night.png')

const BOX_WIDTH = 500
const BOX_HEIGHT = 500

// the speed sliders right of the picture, spaced evenly
const PANEL_WIDTH = 85

// the Sun is in the center
const CX = BOX_WIDTH / 2
const CY = BOX_HEIGHT / 2

const ORBIT_RADIUS = 185

// the planet pictures are square
const PLANET_SIZE = 70
const HALF = PLANET_SIZE / 2

const { cvs, ctx } = setupCanvas('boxCanvas', BOX_WIDTH + PANEL_WIDTH, BOX_HEIGHT, { alpha: false })

function planetCanvas () {
  const cvs = document.createElement('canvas')
  cvs.width = PLANET_SIZE
  cvs.height = PLANET_SIZE

  return cvs.getContext('2d')
}

const dayCTX = planetCanvas()
const nightCTX = planetCanvas()
const shadedCTX = planetCanvas()

// angular speeds, rad/s: Ω on the orbit, ω around the axis;
// the value above a slider and the label under it need the space at the ends
const speed = { min: 0, y: 34, height: BOX_HEIGHT - 72, showValue: true }

const flySlider = new Slider({ ...speed, max: 2, step: 0.1, value: 1, x: BOX_WIDTH + 6, color: 'Goldenrod', label: 'Ω' })
const rotSlider = new Slider({ ...speed, max: 4, step: 0.2, value: 2, x: BOX_WIDTH + 45, color: 'DodgerBlue', label: 'ω' })

const sliders = [flySlider, rotSlider]

makeDraggable(cvs, grabSlider(sliders))

// the angle of the planet on the orbit, counterclockwise from the right,
// and the angle it has turned around its axis
let flyAngle = 0
let rotAngle = 0

// the picture turned around its center
function drawTurned (ctx, picture, angle) {
  ctx.clearRect(0, 0, PLANET_SIZE, PLANET_SIZE)

  ctx.save()
  ctx.translate(HALF, HALF)
  ctx.rotate(angle)
  ctx.drawImage(picture, -HALF, -HALF)
  ctx.restore()
}

// the side facing the Sun is the day picture, the other side is the night one:
// turned so that the Sun is on the left, the planet is cut in half
function drawShadedPlanet () {
  drawTurned(dayCTX, dayPic, flyAngle - rotAngle)
  drawTurned(nightCTX, nightPic, flyAngle - rotAngle)

  shadedCTX.fillStyle = 'black'
  shadedCTX.fillRect(0, 0, PLANET_SIZE, PLANET_SIZE)

  shadedCTX.save()
  shadedCTX.translate(HALF, HALF)
  shadedCTX.rotate(-flyAngle)
  shadedCTX.translate(-HALF, -HALF)

  shadedCTX.drawImage(dayCTX.canvas, 0, 0, HALF, PLANET_SIZE, 0, 0, HALF, PLANET_SIZE)
  shadedCTX.drawImage(nightCTX.canvas, HALF, 0, HALF, PLANET_SIZE, HALF, 0, HALF, PLANET_SIZE)

  shadedCTX.restore()

  ctx.drawImage(shadedCTX.canvas,
    CX + ORBIT_RADIUS * Math.cos(flyAngle) - HALF,
    CY - ORBIT_RADIUS * Math.sin(flyAngle) - HALF
  )
}

function drawTheSun () {
  ctx.drawImage(sunPic, CX - sunPic.naturalWidth / 2, CY - sunPic.naturalHeight / 2)
}

animate((dt) => {
  // the speeds are in rad/s, dt is in ms
  flyAngle = (flyAngle + flySlider.value * dt / 1000) % (2 * Math.PI)
  rotAngle = (rotAngle + rotSlider.value * dt / 1000) % (2 * Math.PI)

  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, BOX_WIDTH + PANEL_WIDTH, BOX_HEIGHT)

  drawShadedPlanet()
  drawTheSun()

  for (const slider of sliders) {
    slider.drawIt(ctx)
  }
})
