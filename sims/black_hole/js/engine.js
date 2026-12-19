import { drawCVS, drawCTX, noiseCVS } from './canvasSetup.js'
import { DT, HEIGHT, WIDTH, CVS_WIDTH } from './parameters.js'
import { Slider, makeInteractive } from './slider.js'

const run = () => setInterval(render, DT)

// gravRadius is proportional to an mass
// so we think of them as of equals
const radii = { real: 100, grav: 150 }

// noise layers rotation, speed in degrees per second
const noiseRotation = { angle: 0, speed: 1 }

// max radius is limited by the noise texture: a rotated
// WIDTH x HEIGHT window covers only the inscribed circle
const MIN_RADIUS = 5
const MAX_RADIUS = 240

const realSlider = new Slider(
  WIDTH + 10, 16, HEIGHT - 32,
  MIN_RADIUS, MAX_RADIUS, 1, radii.real
)
realSlider.setClients([radii], 'real')

const gravSlider = new Slider(
  WIDTH + 45, 16, HEIGHT - 32,
  MIN_RADIUS, MAX_RADIUS, 1, radii.grav,
  'DarkCyan'
)
gravSlider.setClients([radii], 'grav')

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
  noiseRotation.angle += noiseRotation.speed * DT / 1000 * Math.PI / 180
  noiseRotation.angle %= 2 * Math.PI

  const { body: bodyColor, edge: edgeColor } = objectColors(radii.real)

  realSlider.color = edgeColor

  drawCTX.clearRect(0, 0, CVS_WIDTH, HEIGHT)

  if (radii.real >= radii.grav) {
    drawDisc(radii.real, bodyColor)
    drawCircle(radii.grav, 'white')
    drawCircle(radii.real, edgeColor)
  }

  if (radii.real < radii.grav) {
    drawNoiseDisc(radii.grav)
    //drawCircle(radii.grav, 'white')
    drawCircle(radii.real, edgeColor)
  }

  sliders.forEach(slider => slider.drawIt(drawCTX))
}

function drawCircle (radius, color, width = 10) {
  drawCTX.save()

  drawCTX.strokeStyle = color
  drawCTX.lineWidth = width

  drawCTX.beginPath()
  drawCTX.arc(WIDTH / 2, HEIGHT / 2, radius, 0, 2*Math.PI)
  drawCTX.stroke()

  drawCTX.restore()
}

function drawDisc (radius, color) {
  drawCTX.save()

  drawCTX.fillStyle = color

  drawCTX.beginPath()
  drawCTX.arc(WIDTH / 2, HEIGHT / 2, radius, 0, 2*Math.PI)
  drawCTX.fill()

  drawCTX.restore()
}

function drawNoiseDisc (radius) {
  drawCTX.save()

  drawCTX.beginPath()
  drawCTX.arc(WIDTH / 2, HEIGHT / 2, radius, 0, 2*Math.PI)
  drawCTX.clip()

  // no smoothing: pure black & white, so 'difference' works as XOR
  drawCTX.imageSmoothingEnabled = false

  drawNoiseLayer(lowerOffset, noiseRotation.angle)

  drawCTX.globalCompositeOperation = 'difference'
  drawNoiseLayer(upperOffset, -noiseRotation.angle)

  drawCTX.restore()
}

// random window position in the doubled noise texture, multiple of 4
function randomOffset () {
  return {
    sx: 4 * Math.round(Math.random() * (WIDTH / 4)),
    sy: 4 * Math.round(Math.random() * (HEIGHT / 4))
  }
}

// chosen once, so the layers have different textures but don't flicker
const lowerOffset = randomOffset()
let upperOffset = randomOffset()
while (upperOffset.sx === lowerOffset.sx && upperOffset.sy === lowerOffset.sy) {
  upperOffset = randomOffset()
}

// WIDTH x HEIGHT window of the doubled noise texture,
// rotated around the disc center
function drawNoiseLayer ({ sx, sy }, angle) {
  drawCTX.translate(WIDTH / 2, HEIGHT / 2)
  drawCTX.rotate(angle)
  drawCTX.drawImage(noiseCVS, sx, sy, WIDTH, HEIGHT, -WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT)
  drawCTX.resetTransform()
}


export {run}