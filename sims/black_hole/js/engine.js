import { drawCVS, drawCTX } from './canvasSetup.js'
import { WIDTH, HEIGHT, CX, CY, CVS_WIDTH, DT } from './parameters.js'
import { Slider, makeInteractive } from './slider.js'
import { lensStep } from './lens.js'
import { drawNoise } from './noise.js'

const run = () => setInterval(render, DT)

// gravitational radius is proportional to mass,
// so the two are treated as one
const radii = { real: 100, grav: 150 }

// max radius is limited by the noise texture: a rotated
// WIDTH x HEIGHT window covers only the inscribed circle
const MIN_RADIUS = 5
const MAX_RADIUS = 240

// the space under the sliders is for their labels
const realSlider = new Slider(
  WIDTH + 10, 16, HEIGHT - 56,
  MIN_RADIUS, MAX_RADIUS, 1, radii.real
)
realSlider.setClients([radii], 'real')
realSlider.label = 'r'

const gravSlider = new Slider(
  WIDTH + 45, 16, HEIGHT - 56,
  MIN_RADIUS, MAX_RADIUS, 1, radii.grav,
  'DarkCyan'
)
gravSlider.setClients([radii], 'grav')
gravSlider.label = 'm'

const sliders = [realSlider, gravSlider]

makeInteractive(drawCVS, sliders)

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
  const isBlackHole = radii.real < radii.grav

  // the visible disc is the black hole or the body
  lensStep(radii.grav, isBlackHole ? radii.grav : radii.real)

  const { body: bodyColor, edge: edgeColor } = objectColors(radii.real)

  realSlider.color = edgeColor

  drawCTX.clearRect(0, 0, CVS_WIDTH, HEIGHT)

  if (isBlackHole) {
    drawNoiseDisc(radii.grav)
  } else {
    drawDisc(radii.real, bodyColor)
    drawCircle(radii.grav, 'white')
  }
  drawCircle(radii.real, edgeColor)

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
