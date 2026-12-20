import { font } from './font.js'

// vertical slider drawn on a canvas, read its value from slider.value
class Slider {
  constructor ({
    x, y, height,
    min, max, step = 1, value,
    color = 'rgb(50, 50, 200)', // the knob and the filled part of the track
    trackColor = 'rgb(70, 85, 125)',
    label = '', // drawn under the slider, in its color
    showValue = false // the value rounded to hundredths, drawn above the slider
  }) {
    this.x = x
    this.y = y
    this.width = 34
    this.height = height
    // from the ends of the frame to the ends of the track
    this.padding = 10

    this.min = min
    this.max = max
    this.step = step

    this.color = color
    this.trackColor = trackColor
    this.label = label
    this.showValue = showValue

    this.knobR = 9
    this.knobX = x + this.width / 2
    this.knobMinY = y + this.padding + 5
    this.knobMaxY = y + height - this.padding - 5

    this.setValue(value)
  }

  setValue (value) {
    this.value = value

    const relative = (value - this.min) / (this.max - this.min)
    this.knobY = this.knobMaxY - Math.round(relative * (this.knobMaxY - this.knobMinY))
  }

  // the value nearest to the pointer, a multiple of the step from min
  yToValue (pointerY) {
    const y = Math.min(Math.max(pointerY, this.knobMinY), this.knobMaxY)
    const relative = (this.knobMaxY - y) / (this.knobMaxY - this.knobMinY)
    const steps = Math.round(relative * (this.max - this.min) / this.step)

    return Math.min(this.min + steps * this.step, this.max)
  }

  // the slider is its own drag for makeDraggable
  move (event) {
    this.setValue(this.yToValue(event.offsetY))
  }

  isUnder (event) {
    return (
      event.offsetX > this.x &&
      event.offsetX < this.x + this.width &&
      event.offsetY > this.y &&
      event.offsetY < this.y + this.height
    )
  }

  drawIt (ctx) {
    ctx.fillStyle = 'rgb(35, 45, 75)'
    ctx.fillRect(this.x, this.y, this.width, this.height)

    ctx.fillStyle = this.trackColor
    ctx.beginPath()
    ctx.roundRect(
      this.knobX - 5, this.y + this.padding,
      10, this.height - 2 * this.padding, 5
    )
    ctx.fill()

    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.roundRect(
      this.knobX - 5, this.knobY,
      10, this.knobMaxY - this.knobY + 5, 5
    )
    ctx.fill()

    ctx.beginPath()
    ctx.arc(this.knobX, this.knobY, this.knobR, 0, 2 * Math.PI)
    ctx.fill()

    ctx.save()

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (this.label !== '') {
      ctx.font = font(24)
      ctx.fillText(this.label, this.knobX, this.y + this.height + 18)
    }

    if (this.showValue) {
      ctx.font = font(18)
      ctx.fillText(Math.round(this.value * 100) / 100, this.knobX, this.y - 14)
    }

    ctx.restore()
  }
}

// grab function for makeDraggable: a click on a slider sets its value at once
function grabSlider (sliders) {
  return (event) => {
    const slider = sliders.find(slider => slider.isUnder(event))
    slider?.move(event)

    return slider
  }
}

export { Slider, grabSlider }
