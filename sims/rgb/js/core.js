import { font } from '../../common/font.js'

// the simulation shows how the sector colors merge through the screen
// flicker, so it is tied to the frame rate on purpose: the circles turn by
// a set angle every frame, and the frame rate is shown on the screen

// frames per second are counted over one-second windows,
// the shown rate is the average of the last few windows
const WINDOW = 1000 // ms

// a frame longer than this is a pause (a hidden tab), not a slow frame
const PAUSE = 1000 // ms

class FPS {
  constructor (x, y, windows) {
    this.x = x
    this.y = y

    this.windows = windows
    this.rates = []

    this.time = 0
    this.frames = 0

    this.text = '- -'
  }

  // dt is the real time since the previous frame, ms
  evolveIt (dt) {
    // the first frame and the pauses start a new window
    if (dt === 0 || dt > PAUSE) {
      this.time = 0
      this.frames = 0
      return
    }

    this.time += dt
    this.frames++

    if (this.time < WINDOW) return

    this.rates.push(this.frames * 1000 / this.time)
    if (this.rates.length > this.windows) this.rates.shift()

    const sum = this.rates.reduce((a, b) => a + b)
    this.text = Math.round(sum / this.rates.length)

    this.time = 0
    this.frames = 0
  }

  drawIt (ctx) {
    ctx.font = font(48)
    ctx.fillStyle = 'yellow'
    ctx.fillText(this.text, this.x, this.y, 100)
  }
}

class Color {
  constructor (red = 0, green = 0, blue = 0) {
    this.red = red
    this.green = green
    this.blue = blue
  }

  // the brightest of every channel, as the lights of these colors add up
  setMax (...colors) {
    this.red = Math.max(...colors.map(color => color.red))
    this.green = Math.max(...colors.map(color => color.green))
    this.blue = Math.max(...colors.map(color => color.blue))
  }

  toCSS () {
    return `rgb(${this.red}, ${this.green}, ${this.blue})`
  }
}

// a circle of equal sectors, one sector makes a plain disc
class Circle {
  constructor ({ x, y, radius, angle = 0, sectors }) {
    this.x = x
    this.y = y
    this.radius = radius
    this.angle = angle

    this.colors = Array.from({ length: sectors }, () => new Color())
  }

  // degrees per frame, not per second: see the top of the file
  rotate (speed) {
    this.angle -= speed / 180 * Math.PI
  }

  drawIt (ctx) {
    const sector = 2 * Math.PI / this.colors.length

    this.colors.forEach((color, i) => {
      ctx.fillStyle = color.toCSS()
      ctx.beginPath()
      ctx.moveTo(this.x, this.y)
      ctx.arc(this.x, this.y, this.radius,
        this.angle + i * sector, this.angle + (i + 1) * sector)
      ctx.fill()
    })

    ctx.lineWidth = 7
    ctx.strokeStyle = 'black'
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI)
    ctx.stroke()
  }
}

export { FPS, Circle }
