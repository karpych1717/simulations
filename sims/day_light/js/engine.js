import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { loadImage } from '../../common/images.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { SLIDER_WIDTH, Slider, grabSlider } from '../../common/slider.js'

const sunPic = loadImage('./img/sun.png')
const dayPic = loadImage('./img/day.png')
const nightPic = loadImage('./img/night.png')

const BOX_WIDTH = 500
const BOX_HEIGHT = 500

// the two speed sliders right of the picture, and their copy for a portrait
// screen under it (see layout.js): 5 px between them, 6 px around
const SLIDER_STEP = SLIDER_WIDTH + 5
const SLIDERS_MARGIN = 6
const PANEL_WIDTH = SLIDERS_MARGIN + SLIDER_STEP + SLIDER_WIDTH + SLIDERS_MARGIN

// the Sun is in the center
const CX = BOX_WIDTH / 2
const CY = BOX_HEIGHT / 2

const ORBIT_RADIUS = 185

// the planet pictures are square
const PLANET_SIZE = 70
const HALF = PLANET_SIZE / 2

const LANDSCAPE = [BOX_WIDTH + PANEL_WIDTH, BOX_HEIGHT]
const PORTRAIT = [BOX_WIDTH, BOX_HEIGHT + PANEL_WIDTH]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE, { alpha: false })

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

function planetCanvas () {
  const cvs = document.createElement('canvas')
  cvs.width = PLANET_SIZE
  cvs.height = PLANET_SIZE

  return cvs.getContext('2d')
}

const dayCTX = planetCanvas()
const nightCTX = planetCanvas()
const shadedCTX = planetCanvas()

// the i-th slider of an angular speed, rad/s: the value and the label need
// the space at the ends, above and under the standing sliders, right and
// left of the lying ones
const speedSlider = (i, options) => new Slider({
  vertical: {
    x: BOX_WIDTH + SLIDERS_MARGIN + i * SLIDER_STEP,
    y: 34,
    length: BOX_HEIGHT - 34 - 38
  },
  horizontal: {
    x: 34,
    y: BOX_HEIGHT + SLIDERS_MARGIN + i * SLIDER_STEP,
    length: BOX_WIDTH - 34 - 46
  },
  min: 0,
  showValue: true,
  ...options
})

// on the orbit and around the axis
const flySlider = speedSlider(0, { max: 2, step: 0.1, value: 1, color: 'Goldenrod', label: 'Ω' })
const rotSlider = speedSlider(1, { max: 4, step: 0.2, value: 2, color: 'DodgerBlue', label: 'ω' })

const sliders = [flySlider, rotSlider]

makeDraggable(cvs, grabSlider(sliders))

// the angle of the planet on the orbit, counterclockwise from the right,
// and the angle it has turned around its axis
let flyAngle = 0
let rotAngle = 0

// the Sun turns around its axis the same way as the planet, rad/s
const SUN_SPIN = 0.04
let sunAngle = 0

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
  ctx.save()
  ctx.translate(CX, CY)
  // counterclockwise on the screen, as the planet
  ctx.rotate(-sunAngle)
  ctx.drawImage(sunPic, -sunPic.naturalWidth / 2, -sunPic.naturalHeight / 2)
  ctx.restore()
}

animate((dt) => {
  // the speeds are in rad/s, dt is in ms
  flyAngle = (flyAngle + flySlider.value * dt / 1000) % (2 * Math.PI)
  rotAngle = (rotAngle + rotSlider.value * dt / 1000) % (2 * Math.PI)
  sunAngle = (sunAngle + SUN_SPIN * dt / 1000) % (2 * Math.PI)

  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, cvs.width, cvs.height)

  drawShadedPlanet()
  drawTheSun()

  for (const slider of sliders) {
    slider.drawIt(ctx)
  }
})
