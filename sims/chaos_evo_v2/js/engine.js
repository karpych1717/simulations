import { setupCanvas } from '../../common/canvas.js'
import { Slider } from '../../common/slider.js'
import { font } from '../../common/font.js'

const AXES_X = 15
const AXES_Y = 15

const AXES_WIDTH = 400
const AXES_HEIGHT = 400

const PIXEL_SIZE = Math.PI / 200

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

function rnd256 () {
  return 50 + Math.floor(206 * Math.random())
}

function randomColor () {
  return `rgb(${rnd256()},${rnd256()},${rnd256()})`
}

// a point the functions are fitted to, it is dragged up and down
class Point {
  constructor (x = 0, y = 0, r = 5) {
    this.x = x
    this.y = y

    this.r = r
  }

  drawIt (ctx) {
    ctx.fillStyle = '#01ebff'
    ctx.lineWidth = 2
    ctx.strokeStyle = '#000000'

    ctx.beginPath()
    ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
  }

  isOverIt (event) {
    return (event.offsetX - this.x) ** 2 + (event.offsetY - this.y) ** 2 <= this.r ** 2
  }

  isOverPath (event) {
    return (
      (event.offsetX - this.x) ** 2 <= this.r ** 2 &&
      event.offsetY > AXES_Y && event.offsetY < AXES_Y + AXES_HEIGHT
    )
  }

  moveTo (x, y) {
    this.x = clamp(x, AXES_X + this.r, AXES_X + AXES_WIDTH - this.r)
    this.y = clamp(y, AXES_Y + this.r, AXES_Y + AXES_HEIGHT - this.r)
  }
}

const MAX_HARMONICS = 40

// the series takes its settings from the sliders: N is the last harmonic,
// % the chance of a coefficient to mutate, S the size of a mutation
class FourierSeries {
  constructor () {
    this.a0 = 0

    this.a = new Array(MAX_HARMONICS).fill(0)
    this.b = new Array(MAX_HARMONICS).fill(0)

    this.color = randomColor()
  }

  eval (x) {
    let sum = this.a0

    for (let i = 0; i < harmonicsSlider.value; ++i) {
      sum += this.a[i] * Math.cos((i + 1) * x)
      sum += this.b[i] * Math.sin((i + 1) * x)
    }

    return sum
  }

  // every coefficient may change by up to the size,
  // the higher harmonics change less
  mutate () {
    const chance = chanceSlider.value / 100
    const change = (scale) => sizeSlider.value * (2 * Math.random() - 1) / scale

    if (Math.random() < chance) this.a0 += change(1)

    for (let i = 0; i < harmonicsSlider.value; ++i) {
      if (Math.random() < chance) this.a[i] += change((i + 1) ** 2)
      if (Math.random() < chance) this.b[i] += change((i + 1) ** 2)
    }
  }

  // every coefficient of the child is from one of the parents
  love (partner) {
    const child = new FourierSeries()
    const pick = (mine, theirs) => Math.random() < 0.5 ? mine : theirs

    child.a0 = pick(this.a0, partner.a0)

    for (let i = 0; i < harmonicsSlider.value; ++i) {
      child.a[i] = pick(this.a[i], partner.a[i])
      child.b[i] = pick(this.b[i], partner.b[i])
    }

    return child
  }
}

function yToPx (coordinate) {
  return AXES_Y + AXES_HEIGHT / 2 - coordinate / PIXEL_SIZE
}

function xToNum (coordinate) {
  return (coordinate - AXES_X - AXES_WIDTH / 2) * PIXEL_SIZE
}

function yToNum (coordinate) {
  return (-coordinate + AXES_Y + AXES_HEIGHT / 2) * PIXEL_SIZE
}

// the buttons are a column right of the axes, as high as the axes
const BUTTONS_X = AXES_X + AXES_WIDTH + 20
const BUTTON_WIDTH = 130
const BUTTON_HEIGHT = 50
const BUTTON_STEP = 70

class Button {
  constructor ({ text, y, click }) {
    this.x = BUTTONS_X
    this.y = y

    this.width = BUTTON_WIDTH
    this.height = BUTTON_HEIGHT

    this.text = text
    this.click = click
  }

  // a blocked button has dim text
  drawIt (ctx, isBlocked = false) {
    ctx.lineWidth = 7
    ctx.strokeStyle = 'darkCyan'
    ctx.strokeRect(this.x, this.y, this.width, this.height)

    ctx.fillStyle = '#040414'
    ctx.fillRect(this.x, this.y, this.width, this.height)

    ctx.fillStyle = isBlocked ? '#3e4966' : '#95b0e0'
    ctx.font = font(25)
    // from the left, with the same margin on the right
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(this.text, this.x + 10, this.y + this.height / 2, this.width - 20)
  }

  isOverIt (event) {
    return (
      event.offsetX > this.x && event.offsetX < this.x + this.width &&
      event.offsetY > this.y && event.offsetY < this.y + this.height
    )
  }
}

let isPointerDown = false

let target
let isTargetOn = false

let draggedSlider

// frames left to animate, the buttons do not work meanwhile
let framesLeft = 0

const axes = {
  x: AXES_X,
  y: AXES_Y,

  width: AXES_WIDTH,
  height: AXES_HEIGHT,

  points: [],

  series: [],

  generation: 0,

  drawBoard (ctx) {
    ctx.fillStyle = 'Black'
    ctx.fillRect(this.x, this.y, this.width, this.height)
  },

  drawFrame (ctx) {
    ctx.lineWidth = 7
    ctx.strokeStyle = 'darkCyan'
    ctx.strokeRect(this.x, this.y, this.width, this.height)
  },

  pointsInit (n = 30) {
    this.points = []

    for (let i = 0; i < n; i++) {
      this.points.push(new Point(this.x + (i + 0.5) * this.width / n, this.y + this.height / 2))
    }
  },

  seriesInit (n = 20) {
    this.series = []

    for (let i = 0; i < n; i++) {
      this.series.push(new FourierSeries())
    }
  },

  seriesMutate () {
    for (const serie of this.series) {
      serie.mutate()
    }
  },

  evolve (time = 1) {
    for (let t = 0; t < time; ++t) {
      const newGeneration = []

      for (const serie of this.series) {
        serie.good = 0

        for (const point of this.points) {
          serie.good += (yToNum(point.y) - serie.eval(xToNum(point.x))) ** 2
        }
      }

      this.series.sort((x, y) => x.good - y.good)

      for (let i = 0; i < 5; ++i) {
        newGeneration.push(this.series[2].love(this.series[0]))
        newGeneration.push(this.series[4].love(this.series[0]))

        newGeneration.push(this.series[3].love(this.series[1]))
        newGeneration.push(this.series[5].love(this.series[1]))
      }

      for (const serie of newGeneration) {
        serie.mutate()
      }

      this.series = newGeneration

      this.generation++
    }
  },

  drawPoints (ctx) {
    for (const point of this.points) {
      point.drawIt(ctx)
    }
  },

  drawSeries (ctx) {
    for (const serie of this.series) {
      this.drawTheFunction(x => serie.eval(x), serie.color, ctx)
    }
  },

  // every 4th pixel, the curve breaks where it leaves the axes
  drawTheFunction (theFunction, color, ctx) {
    ctx.lineWidth = 3
    ctx.strokeStyle = color

    ctx.beginPath()

    ctx.moveTo(this.x, yToPx(theFunction(xToNum(this.x))))

    let isDrawing = true

    for (let i = this.x + 1; i <= this.x + this.width; i += 4) {
      const y = yToPx(theFunction(xToNum(i)))
      const isInside = y > AXES_Y && y < AXES_Y + AXES_HEIGHT

      if (isInside && isDrawing) {
        ctx.lineTo(i, y)
      } else {
        ctx.moveTo(i, y)
      }

      isDrawing = isInside
    }

    ctx.stroke()
  }
}

axes.seriesInit()
axes.pointsInit()

const buttons = [
  { text: '+1', click: () => axes.evolve() },
  { text: '+10', click: () => animate(() => axes.evolve(), 10) },
  { text: '+99', click: () => animate(() => axes.evolve(), 99) },
  {
    text: 'Chaos 0',
    click: () => {
      axes.seriesInit()

      axes.generation = 0
    }
  },
  { text: 'Chaos 99', click: () => animate(() => axes.seriesMutate(), 99) },
  {
    text: 'Reset',
    click: () => {
      axes.seriesInit()
      axes.pointsInit()

      axes.generation = 0
    }
  }
].map((button, i) => new Button({ ...button, y: AXES_Y + i * BUTTON_STEP }))

// the setting sliders are a row right of the buttons, as high as the axes:
// the value above a slider and the label under it fit in that height
const SLIDERS_X = BUTTONS_X + BUTTON_WIDTH + 20
const SLIDER_STEP = 50

const settingSlider = (i, options) => new Slider({
  x: SLIDERS_X + i * SLIDER_STEP,
  y: AXES_Y + 25,
  height: AXES_HEIGHT - 55,
  color: 'DarkCyan',
  showValue: true,
  ...options
})

const chanceSlider = settingSlider(0, { min: 0, max: 100, value: 1, label: '%' })
const sizeSlider = settingSlider(1, { min: 0, max: Math.PI, step: 0.01, value: Math.PI / 10, label: 'S' })
const harmonicsSlider = settingSlider(2, { min: 0, max: MAX_HARMONICS, value: 4, label: 'N' })

const settingSliders = [chanceSlider, sizeSlider, harmonicsSlider]

// the same margin around everything
const lastSlider = settingSliders[settingSliders.length - 1]
const BoxWidth = lastSlider.x + lastSlider.width + AXES_X
const BoxHeight = AXES_Y + AXES_HEIGHT + AXES_Y

const { cvs, ctx } = setupCanvas('boxCanvas', BoxWidth, BoxHeight)

cvs.addEventListener('pointerdown', targetOnClick)

cvs.addEventListener('pointermove', moveByMouse)

window.addEventListener('pointerup', releaseTarget)

function render () {
  axes.drawFrame(ctx)
  axes.drawBoard(ctx)

  axes.drawSeries(ctx)
  axes.drawPoints(ctx)

  ctx.clearRect(SLIDERS_X, 0, BoxWidth - SLIDERS_X, BoxHeight)
  settingSliders.forEach(slider => slider.drawIt(ctx))
}

function drawButtons () {
  buttons.forEach(button => button.drawIt(ctx, framesLeft > 0))
}

drawButtons()

render()

// runs the step once a frame for the given number of frames,
// the buttons are blocked meanwhile
function animate (step, frames) {
  framesLeft = frames
  drawButtons()

  function frame () {
    step()
    render()

    framesLeft--

    if (framesLeft > 0) {
      window.requestAnimationFrame(frame)
    } else {
      drawButtons()
    }
  }

  frame()
}

// the scene is drawn only on changes, a click on a slider sets its value at once
function moveSlider (event) {
  draggedSlider.move(event)
  window.requestAnimationFrame(render)
}

function targetOnClick (event) {
  // a drag that starts on a slider does not catch the points on its way
  draggedSlider = settingSliders.find(slider => slider.isUnder(event))

  if (draggedSlider !== undefined) {
    moveSlider(event)
    return
  }

  isPointerDown = true

  if (!isTargetOn) {
    target = buttons.find(button => button.isOverIt(event))

    if (target !== undefined) {
      if (framesLeft === 0) target.click()
      target = undefined

      window.requestAnimationFrame(render)
    } else {
      target = axes.points.find(point => point.isOverIt(event))

      if (target !== undefined) {
        isTargetOn = true
      }
    }
  }
}

function moveByMouse (event) {
  if (draggedSlider !== undefined) {
    moveSlider(event)
  } else if (isTargetOn) {
    target.moveTo(target.x, event.offsetY)
    window.requestAnimationFrame(render)

    if ((target.x - event.offsetX) ** 2 > target.r ** 2) {
      isTargetOn = false
    }
  } else if (isPointerDown) {
    target = axes.points.find(point => point.isOverPath(event))

    if (target !== undefined) {
      isTargetOn = true
      target.moveTo(target.x, event.offsetY)
      window.requestAnimationFrame(render)
    }
  }
}

// it listens on the window, so a release outside the canvas ends the drag too;
// the point stays where the last move over the canvas put it: offsetY of
// this event can be relative to another element
function releaseTarget () {
  isPointerDown = false
  draggedSlider = undefined

  target = undefined
  isTargetOn = false
}
