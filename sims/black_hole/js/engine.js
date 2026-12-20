import { Slider, grabSlider } from '../../common/slider.js'
import { makeDraggable } from '../../common/pointer.js'
import { drawCVS, drawCTX } from './canvasSetup.js'
import { WIDTH, HEIGHT, CX, CY, CVS_WIDTH, DT } from './parameters.js'
import { lensStep } from './lens.js'
import { drawNoise } from './noise.js'

const run = () => setInterval(render, DT)

// max radius is limited by the noise texture: a rotated
// WIDTH x HEIGHT window covers only the inscribed circle
const MIN_RADIUS = 5
const MAX_RADIUS = 240

// two frames spaced evenly in the panel, with room for the labels below
const realSlider = new Slider({
  x: WIDTH + 6,
  y: 16,
  height: HEIGHT - 56,
  min: MIN_RADIUS,
  max: MAX_RADIUS,
  value: 100,
  label: 'r'
})

// gravitational radius is proportional to mass,
// so the two are treated as one
const gravSlider = new Slider({
  x: WIDTH + 45,
  y: 16,
  height: HEIGHT - 56,
  min: MIN_RADIUS,
  max: MAX_RADIUS,
  value: 150,
  color: 'DarkCyan',
  label: 'm'
})

const sliders = [realSlider, gravSlider]

makeDraggable(drawCVS, grabSlider(sliders))

// object color: light blue when small, red when big
const SMALL = { hue: 205, bodyLight: 62, edgeLight: 80 }
const BIG = { hue: 0, bodyLight: 35, edgeLight: 55 }

function objectColors (radius) {
  const relative = (radius - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS)
  const mix = (small, big) => small + relative * (big - small)

  const hue = mix(SMALL.hue, BIG.hue)

  return {
    body: `hsl(${hue}, 70%, ${mix(SMALL.bodyLight, BIG.bodyLight)}%)`,
    edge: `hsl(${hue}, 85%, ${mix(SMALL.edgeLight, BIG.edgeLight)}%)`
  }
}

function render () {
  const real = realSlider.value
  const grav = gravSlider.value
  const isBlackHole = real < grav

  // the visible disc is the black hole or the body
  lensStep(grav, isBlackHole ? grav : real)

  const { body: bodyColor, edge: edgeColor } = objectColors(real)

  realSlider.color = edgeColor

  drawCTX.clearRect(0, 0, CVS_WIDTH, HEIGHT)

  if (isBlackHole) {
    drawNoiseDisc(grav)
  } else {
    drawDisc(real, bodyColor)
    drawCircle(grav, 'white')
  }
  drawCircle(real, edgeColor)

  // the same color as the canvas background of the other simulations
  drawCTX.fillStyle = '#161935'
  drawCTX.fillRect(WIDTH, 0, CVS_WIDTH - WIDTH, HEIGHT)

  sliders.forEach(slider => slider.drawIt(drawCTX))
}

// every drawing sets its own style, so no save/restore is needed
function circlePath (radius) {
  drawCTX.beginPath()
  drawCTX.arc(CX, CY, radius, 0, 2 * Math.PI)
}

function drawCircle (radius, color) {
  drawCTX.strokeStyle = color
  drawCTX.lineWidth = 10

  circlePath(radius)
  drawCTX.stroke()
}

function drawDisc (radius, color) {
  drawCTX.fillStyle = color

  circlePath(radius)
  drawCTX.fill()
}

function drawNoiseDisc (radius) {
  drawCTX.save()

  circlePath(radius)
  drawCTX.clip()
  drawNoise()

  drawCTX.restore()
}

export { run }
