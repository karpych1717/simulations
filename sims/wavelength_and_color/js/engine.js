import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { font } from '../../common/font.js'
import { clamp, isInside } from '../../common/geometry.js'
import { drawPauseIcon } from '../../common/pause_icon.js'
import { makeDraggable } from '../../common/pointer.js'

const BOX_WIDTH = 700
const BOX_HEIGHT = 500

const { cvs, ctx } = setupCanvas('boxCanvas', BOX_WIDTH, BOX_HEIGHT, { alpha: false })

// the color of light by its wavelength in nm, the approximation by Dan Bruton:
// the channels are linear on the parts of the spectrum
function colorOf (nm) {
  // the eye does not see it
  if (nm < 380 || nm > 780) return 'black'

  let r = 0
  let g = 0
  let b = 0

  if (nm < 440) {
    r = (440 - nm) / 60
    b = 1
  } else if (nm < 490) {
    g = (nm - 440) / 50
    b = 1
  } else if (nm < 510) {
    g = 1
    b = (510 - nm) / 20
  } else if (nm < 580) {
    r = (nm - 510) / 70
    g = 1
  } else if (nm < 645) {
    r = 1
    g = (645 - nm) / 65
  } else {
    r = 1
  }

  // the eye sees the edges of the spectrum worse: the brightness goes
  // down to zero at its ends, smoothly, with no break at either end
  const smooth = (t) => t * t * (3 - 2 * t)

  let brightness = 1
  if (nm < 420) brightness = smooth((nm - 380) / 40)
  if (nm > 700) brightness = smooth((780 - nm) / 80)

  // with the gamma 0.8
  const channel = (value) => Math.round(255 * (value * brightness) ** 0.8)

  return `rgb(${channel(r)}, ${channel(g)}, ${channel(b)})`
}

// what the slider sets, nm: the color and the wave go by it
let wavelength = 526

// the wave and the track of the slider are as thick
const LINE_WIDTH = 10

// 1 px of the wave on the screen is 2 nm of light
const NM_PER_PX = 2

const wave = { y: 200, amplitude: 100, phase: 0 }

let isOnPause = false

// the phase speed is the same for every wavelength
function moveWave (dt) {
  wave.phase = (wave.phase + dt / wavelength) % (2 * Math.PI)
}

function drawWave () {
  const length = wavelength / NM_PER_PX

  ctx.strokeStyle = colorOf(wavelength)
  ctx.lineWidth = LINE_WIDTH

  // it goes past the edges, so its ends are not seen
  ctx.beginPath()
  for (let x = -LINE_WIDTH; x <= BOX_WIDTH + LINE_WIDTH; x++) {
    ctx.lineTo(x, wave.y + wave.amplitude * Math.cos(2 * Math.PI * x / length - wave.phase))
  }
  ctx.stroke()
}

// the controls sit halfway between the wave and the bottom of the canvas
const CONTROLS_Y = 408

const pauseButton = { x: 620, y: CONTROLS_Y - 26, width: 50, height: 50 }

function drawPauseButton () {
  const { x, y, width, height } = pauseButton

  drawPauseIcon(ctx, x + width / 2, y + height / 2, isOnPause)
}

// the track goes a little past the visible spectrum, 380 to 780 nm, so the
// light goes black at both ends; the red end fades out twice as long,
// so the track goes past it less, and the dark parts are equal
const MIN_WAVELENGTH = 368 // nm
const MAX_WAVELENGTH = 788 // nm

const track = { x: 200, y: CONTROLS_Y, width: 400 }
const KNOB_RADIUS = 15

// the wavelength at the point of the track, and the other way round
const wavelengthAt = (x) => Math.round(
  MIN_WAVELENGTH + (MAX_WAVELENGTH - MIN_WAVELENGTH) * (x - track.x) / track.width
)
const xOf = (nm) =>
  track.x + track.width * (nm - MIN_WAVELENGTH) / (MAX_WAVELENGTH - MIN_WAVELENGTH)

const onTrack = (x) => clamp(x, track.x, track.x + track.width)

// within the knob radius of the track: the knob is always on it
const isTrackUnder = ({ offsetX, offsetY }) =>
  Math.hypot(offsetX - onTrack(offsetX), offsetY - track.y) < KNOB_RADIUS

// the track shows the whole spectrum, a color stop for every px
const spectrum = ctx.createLinearGradient(track.x, 0, track.x + track.width, 0)
for (let i = 0; i <= track.width; i++) {
  spectrum.addColorStop(i / track.width, colorOf(wavelengthAt(track.x + i)))
}

// from the middle of the track to its frame lines
const FRAME_GAP = 4

function drawLevel (from, to, y, style) {
  ctx.strokeStyle = style
  ctx.lineWidth = LINE_WIDTH

  ctx.beginPath()
  ctx.moveTo(from, y)
  ctx.lineTo(to, y)
  ctx.stroke()
}

function drawKnob (radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(xOf(wavelength), track.y, radius, 0, 2 * Math.PI)
  ctx.fill()
}

function drawSlider () {
  const { x, y, width } = track

  for (const frameY of [y - FRAME_GAP, y + FRAME_GAP]) {
    drawLevel(x - FRAME_GAP, x + width + FRAME_GAP, frameY, 'hsl(0, 0%, 10%)')
  }
  drawLevel(x, x + width, y, spectrum)

  ctx.fillStyle = 'white'
  ctx.font = font(60)
  ctx.fillText(wavelength + 'nm', x - 170, y + 15, 140)

  // the chosen color in the middle of the knob, as thick as the track
  drawKnob(KNOB_RADIUS, 'white')
  drawKnob(LINE_WIDTH / 2, colorOf(wavelength))
}

// a click on the slider takes the knob there at once
makeDraggable(cvs, (event) => {
  if (isTrackUnder(event)) {
    const move = ({ offsetX }) => { wavelength = wavelengthAt(onTrack(offsetX)) }

    move(event)
    return { move }
  }

  if (isInside(pauseButton, event.offsetX, event.offsetY)) isOnPause = !isOnPause

  return undefined
})

animate((dt) => {
  if (!isOnPause) moveWave(dt)

  // black, the canvas has no transparency
  ctx.clearRect(0, 0, BOX_WIDTH, BOX_HEIGHT)

  drawWave()
  drawSlider()
  drawPauseButton()
})
