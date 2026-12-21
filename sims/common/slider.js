import { font } from './font.js'

// the frame across, and from its ends to the ends of the track
const WIDTH = 34
const PADDING = 10
// from the ends of the frame to the farthest centers of the knob
const END = PADDING + 5

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// a slider drawn on a canvas, read its value from slider.value. It is drawn
// in each of its places, all of them show the same value: a vertical one,
// the min at the bottom, and a horizontal one, the vertical one turned
// clockwise, the min on the left (see layout.js). The label is beyond
// the min end, the value beyond the max end
class Slider {
  constructor ({
    vertical, horizontal, // { x, y, length }, x and y of the frame corner
    min, max, step = 1, value,
    color = 'rgb(50, 50, 200)', // the knob and the filled part of the track
    trackColor = 'rgb(70, 85, 125)',
    label = '', // in the slider color
    showValue = false // rounded to hundredths
  }) {
    this.places = []
    if (vertical !== undefined) this.places.push({ ...vertical, isHorizontal: false })
    if (horizontal !== undefined) this.places.push({ ...horizontal, isHorizontal: true })

    this.min = min
    this.max = max
    this.step = step
    this.value = value

    this.color = color
    this.trackColor = trackColor
    this.label = label
    this.showValue = showValue
  }

  // the value nearest to the pointer, a multiple of the step from min
  valueAt ({ x, y, length, isHorizontal }, event) {
    // from the min end of the frame
    const along = isHorizontal ? event.offsetX - x : y + length - event.offsetY
    const range = length - 2 * END
    const relative = clamp(along - END, 0, range) / range
    const steps = Math.round(relative * (this.max - this.min) / this.step)

    return Math.min(this.min + steps * this.step, this.max)
  }

  // the drag for makeDraggable if the pointer is over one of the places:
  // a click sets the value at once, the drag goes on in that place
  grab (event) {
    const place = this.places.find(({ x, y, length, isHorizontal }) => {
      const [width, height] = isHorizontal ? [length, WIDTH] : [WIDTH, length]

      return (
        event.offsetX > x && event.offsetX < x + width &&
        event.offsetY > y && event.offsetY < y + height
      )
    })
    if (place === undefined) return undefined

    const drag = {
      move: (event) => { this.value = this.valueAt(place, event) }
    }
    drag.move(event)

    return drag
  }

  drawIt (ctx) {
    for (const place of this.places) {
      this.drawFrame(ctx, place)
      this.drawTexts(ctx, place)
    }
  }

  drawFrame (ctx, { x, y, length, isHorizontal }) {
    ctx.save()

    // drawn as a vertical one with the corner at (0, 0)
    if (isHorizontal) {
      ctx.transform(0, 1, -1, 0, x + length, y)
    } else {
      ctx.translate(x, y)
    }

    ctx.fillStyle = 'rgb(35, 45, 75)'
    ctx.fillRect(0, 0, WIDTH, length)

    ctx.fillStyle = this.trackColor
    ctx.beginPath()
    ctx.roundRect(WIDTH / 2 - 5, PADDING, 10, length - 2 * PADDING, 5)
    ctx.fill()

    const relative = (this.value - this.min) / (this.max - this.min)
    const knobY = length - END - Math.round(relative * (length - 2 * END))

    // the track is filled from the min end to the knob
    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.roundRect(WIDTH / 2 - 5, knobY, 10, length - PADDING - knobY, 5)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(WIDTH / 2, knobY, 9, 0, 2 * Math.PI)
    ctx.fill()

    ctx.restore()
  }

  // not turned: a vertical slider has the label under it and the value
  // above it, a horizontal one has the label on the left and the value
  // on the right
  drawTexts (ctx, { x, y, length, isHorizontal }) {
    ctx.save()

    ctx.fillStyle = this.color
    ctx.textBaseline = 'middle'

    if (this.label !== '') {
      ctx.font = font(24)
      ctx.textAlign = 'center'

      if (isHorizontal) {
        ctx.fillText(this.label, x - 18, y + WIDTH / 2)
      } else {
        ctx.fillText(this.label, x + WIDTH / 2, y + length + 18)
      }
    }

    if (this.showValue) {
      const text = Math.round(this.value * 100) / 100
      ctx.font = font(18)

      if (isHorizontal) {
        ctx.textAlign = 'left'
        ctx.fillText(text, x + length + 8, y + WIDTH / 2)
      } else {
        ctx.textAlign = 'center'
        ctx.fillText(text, x + WIDTH / 2, y - 14)
      }
    }

    ctx.restore()
  }
}

// grab function for makeDraggable
function grabSlider (sliders) {
  return (event) => {
    for (const slider of sliders) {
      const drag = slider.grab(event)
      if (drag !== undefined) return drag
    }

    return undefined
  }
}

export { Slider, grabSlider }
