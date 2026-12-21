import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { makeDraggable } from '../../common/pointer.js'
import { font } from '../../common/font.js'
import { drawPauseIcon } from '../../common/pause_icon.js'

const BOXWIDTH = 700
const BOXHEIGHT = 500

// gap between the slider track and its frame lines
const SFRAME = 4

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// the color of light by its wavelength in nm, the approximation by Dan Bruton:
// the channels are linear on the parts of the spectrum
function wavelengthToColor (nm) {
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

let color = 'black'

const sine = {
  y: 200,
  phi: 0,
  A: 100,
  // the wavelength on the screen, px
  lambda: 0,
  isOnPause: false,

  evolveIt (dt) {
    if (this.isOnPause) return

    // the phase speed is the same for every wavelength
    this.phi = (this.phi + dt / this.lambda / 2) % (2 * Math.PI)
  },

  drawIt (ctx) {
    ctx.strokeStyle = color

    ctx.beginPath()
    ctx.moveTo(-10, this.y + this.A * Math.cos(2 * Math.PI / this.lambda * -10 - this.phi))

    for (let x = -9; x <= BOXWIDTH + 10; x++) {
      ctx.lineTo(x, this.y + this.A * Math.cos(2 * Math.PI / this.lambda * x - this.phi))
    }

    ctx.stroke()
  }
}

// the controls sit halfway between the wave and the bottom of the canvas
const CONTROLS_Y = 408

const button = {
  x: 620,
  y: CONTROLS_Y - 26,
  width: 50,
  height: 50,

  isUnder (event) {
    return (
      event.offsetX >= this.x && event.offsetX <= this.x + this.width &&
      event.offsetY >= this.y && event.offsetY <= this.y + this.height
    )
  },

  drawIt (ctx) {
    drawPauseIcon(ctx, this.x + this.width / 2, this.y + this.height / 2, sine.isOnPause)
  }
}

// the track goes a little past the visible spectrum, 380 to 780 nm, so the
// light goes black at both ends; the red end fades out twice as long,
// so the track goes past it less, and the dark parts are equal
const MIN_WAVELENGTH = 368 // nm
const MAX_WAVELENGTH = 788 // nm

// horizontal slider, its state is the knob position on the track, 0 to 400
const slider = {
  x: 200,
  y: CONTROLS_Y,
  width: 400,
  radius: 15,

  state: 0,
  wavelength: 0,

  toWavelength (state) {
    return Math.round(MIN_WAVELENGTH + (MAX_WAVELENGTH - MIN_WAVELENGTH) * state / this.width)
  },

  setState (state) {
    this.state = clamp(state, 0, this.width)
    this.wavelength = this.toWavelength(this.state)

    color = wavelengthToColor(this.wavelength)

    // the wave on the screen, 1 px is 2 nm
    sine.lambda = this.wavelength / 2
  },

  // within the knob radius of the track: the knob is always on it
  isUnder (event) {
    const nearest = clamp(event.offsetX, this.x, this.x + this.width)
    return Math.hypot(event.offsetX - nearest, event.offsetY - this.y) < this.radius
  },

  // the slider is its own drag for makeDraggable
  move (event) {
    this.setState(event.offsetX - this.x)
  },

  drawIt (ctx) {
    ctx.strokeStyle = 'hsl(0, 0%, 10%)'

    ctx.beginPath()
    ctx.moveTo(this.x - SFRAME, this.y - SFRAME)
    ctx.lineTo(this.x + this.width + SFRAME, this.y - SFRAME)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(this.x - SFRAME, this.y + SFRAME)
    ctx.lineTo(this.x + this.width + SFRAME, this.y + SFRAME)
    ctx.stroke()

    ctx.strokeStyle = spectrum

    ctx.beginPath()
    ctx.moveTo(this.x, this.y)
    ctx.lineTo(this.x + this.width, this.y)
    ctx.stroke()

    ctx.fillStyle = 'white'
    ctx.fillText(this.wavelength + 'nm', this.x - 170, this.y + 15, 140)

    ctx.beginPath()
    ctx.arc(this.x + this.state, this.y, this.radius, 0, 2 * Math.PI, true)
    ctx.fill()

    // the chosen color in the middle of the knob, as thick as the track
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(this.x + this.state, this.y, ctx.lineWidth / 2, 0, 2 * Math.PI)
    ctx.fill()
  }
}

slider.setState(150)

const { cvs, ctx } = setupCanvas('boxCanvas', BOXWIDTH, BOXHEIGHT, { alpha: false })

ctx.lineWidth = 10
ctx.font = font(60)

// the slider track shows the whole spectrum, a color stop for every px
const spectrum = ctx.createLinearGradient(slider.x, 0, slider.x + slider.width, 0)
for (let state = 0; state <= slider.width; state++) {
  spectrum.addColorStop(state / slider.width, wavelengthToColor(slider.toWavelength(state)))
}

// a click on the slider takes the knob there at once
makeDraggable(cvs, (event) => {
  if (slider.isUnder(event)) {
    slider.move(event)
    return slider
  }

  if (button.isUnder(event)) sine.isOnPause = !sine.isOnPause

  return undefined
})

animate((dt) => {
  sine.evolveIt(dt)

  // black, the canvas has no transparency
  ctx.clearRect(0, 0, BOXWIDTH, BOXHEIGHT)

  for (const obj of [sine, slider, button]) {
    obj.drawIt(ctx)
  }
})
