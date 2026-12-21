import { setupCanvas } from '../../common/canvas.js'
import { fitToScreen } from '../../common/layout.js'
import { Slider, grabSlider } from '../../common/slider.js'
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

// the axes and the controls are blocks in the same frames: the controls
// are right of the axes, as high as them, and their copy for a portrait
// screen is under them, as wide (see layout.js); the controls keep a gap
// to their frame
const RIGHT_X = AXES_X + AXES_WIDTH + 20
const BOTTOM_Y = AXES_Y + AXES_HEIGHT + 20
const CONTROLS_PADDING = 12

// the frame of a block: a dark cyan line just outside it,
// 2 px as the border of the canvas
function drawFrame (ctx, x, y, width, height) {
  ctx.lineWidth = 2
  ctx.strokeStyle = 'darkCyan'
  ctx.strokeRect(x - 1, y - 1, width + 2, height + 2)
}

// the buttons are a column of squares, as high as the controls block
// inside, and a row in the copy
const BUTTON_SIZE = 56
const BUTTON_STEP = 64

// the button pictures are drawn around the center (cx, cy),
// in the color of the button text
const ICON_COLOR = '#95b0e0'

// Chaos 99: the curves mutate into random sums of harmonics;
// the phases differ, so the harmonics do not all cross at one point
const HARMONICS = [
  { periods: 1, amplitude: 13, phase: 0.8, color: '#ff5a5a' },
  { periods: 2, amplitude: 9, phase: 2.4, color: '#ffd23f' },
  { periods: 3, amplitude: 5, phase: 4.2, color: '#5ad27a' }
]

// Chaos 0: all the curves become a flat line, drawn in the green
// of the harmonics: it suits the cyan points and frames best
function drawFlatLine (ctx, cx, cy) {
  ctx.strokeStyle = HARMONICS[2].color
  ctx.lineWidth = 4

  ctx.beginPath()
  ctx.moveTo(cx - 18, cy)
  ctx.lineTo(cx + 18, cy)
  ctx.stroke()
}

function drawHarmonics (ctx, cx, cy) {
  ctx.lineWidth = 3

  for (const { periods, amplitude, phase, color } of HARMONICS) {
    ctx.strokeStyle = color
    ctx.beginPath()

    for (let x = -18; x <= 18; x++) {
      ctx.lineTo(cx + x, cy - amplitude * Math.sin(2 * Math.PI * periods * (x + 18) / 36 + phase))
    }

    ctx.stroke()
  }
}

// Reset: a circular arrow, as for reloading
function drawCircularArrow (ctx, cx, cy) {
  const r = 15
  // clockwise from the right of the top round to its left, a gap at the top
  const start = -Math.PI / 2 + 0.5
  const end = start + 2 * Math.PI - 1

  ctx.strokeStyle = ICON_COLOR
  ctx.fillStyle = ICON_COLOR
  ctx.lineWidth = 4

  ctx.beginPath()
  ctx.arc(cx, cy, r, start, end)
  ctx.stroke()

  // the head at the end, pointing along the arc
  const px = cx + r * Math.cos(end)
  const py = cy + r * Math.sin(end)
  const tx = -Math.sin(end)
  const ty = Math.cos(end)

  ctx.beginPath()
  ctx.moveTo(px + 9 * tx, py + 9 * ty)
  ctx.lineTo(px + 8 * ty, py - 8 * tx)
  ctx.lineTo(px - 8 * ty, py + 8 * tx)
  ctx.fill()
}

class Button {
  constructor ({ text, icon, x, y, click }) {
    this.x = x
    this.y = y

    this.width = BUTTON_SIZE
    this.height = BUTTON_SIZE

    this.text = text
    this.icon = icon
    this.click = click
  }

  // a blocked button is covered with a transparent dark square
  drawIt (ctx, isBlocked = false) {
    // the color of the slider frames
    ctx.fillStyle = 'rgb(35, 45, 75)'
    ctx.fillRect(this.x, this.y, this.width, this.height)

    const cx = this.x + this.width / 2
    const cy = this.y + this.height / 2

    if (this.icon !== undefined) {
      ctx.save()
      ctx.lineCap = 'round'
      this.icon(ctx, cx, cy)
      ctx.restore()
    } else {
      ctx.fillStyle = ICON_COLOR
      ctx.font = font(24)
      // in the middle, at least 8 px from the edges
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.text, cx, cy, this.width - 16)
    }

    if (isBlocked) {
      ctx.fillStyle = 'rgba(4, 4, 20, 0.6)'
      ctx.fillRect(this.x, this.y, this.width, this.height)
    }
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

let sliderDrag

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
    drawFrame(ctx, this.x, this.y, this.width, this.height)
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
    icon: drawFlatLine,
    click: () => {
      axes.seriesInit()

      axes.generation = 0
    }
  },
  { icon: drawHarmonics, click: () => animate(() => axes.seriesMutate(), 99) },
  {
    icon: drawCircularArrow,
    click: () => {
      axes.seriesInit()
      axes.pointsInit()

      axes.generation = 0
    }
  }
].flatMap((button, i) => [
  new Button({ ...button, x: RIGHT_X + CONTROLS_PADDING, y: AXES_Y + CONTROLS_PADDING + i * BUTTON_STEP }),
  new Button({ ...button, x: AXES_X + CONTROLS_PADDING + i * BUTTON_STEP, y: BOTTOM_Y + CONTROLS_PADDING })
])

// the setting sliders are 20 px after the buttons across the block:
// a row of vertical ones, the value above them (23 px) and the label under
// them (30 px) fit in the block too; in the copy they lie one under
// another, the label left of them (30 px), the value right of them (48 px)
const SLIDERS_FROM = CONTROLS_PADDING + BUTTON_SIZE + 20
const SLIDER_STEP = 50

const settingSlider = (i, options) => new Slider({
  vertical: {
    x: RIGHT_X + SLIDERS_FROM + i * SLIDER_STEP,
    y: AXES_Y + CONTROLS_PADDING + 23,
    length: AXES_HEIGHT - 2 * CONTROLS_PADDING - 23 - 30
  },
  horizontal: {
    x: AXES_X + CONTROLS_PADDING + 30,
    y: BOTTOM_Y + SLIDERS_FROM + i * SLIDER_STEP,
    length: AXES_WIDTH - 2 * CONTROLS_PADDING - 30 - 48
  },
  color: 'DarkCyan',
  showValue: true,
  ...options
})

const chanceSlider = settingSlider(0, { min: 0, max: 100, value: 1, label: '%' })
const sizeSlider = settingSlider(1, { min: 0, max: Math.PI, step: 0.01, value: Math.PI / 10, label: 'S' })
const harmonicsSlider = settingSlider(2, { min: 0, max: MAX_HARMONICS, value: 4, label: 'N' })

const settingSliders = [chanceSlider, sizeSlider, harmonicsSlider]

const grabSettings = grabSlider(settingSliders)

// across, the controls end after the last slider frame (34 px),
// with the same gap to the frame
const CONTROLS_DEPTH = SLIDERS_FROM + (settingSliders.length - 1) * SLIDER_STEP + 34 + CONTROLS_PADDING

const LANDSCAPE = [RIGHT_X + CONTROLS_DEPTH + AXES_X, AXES_Y + AXES_HEIGHT + AXES_Y]
const PORTRAIT = [AXES_X + AXES_WIDTH + AXES_X, BOTTOM_Y + CONTROLS_DEPTH + AXES_Y]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

cvs.addEventListener('pointerdown', targetOnClick)

cvs.addEventListener('pointermove', moveByMouse)

window.addEventListener('pointerup', releaseTarget)

// the scene is drawn only on changes
function render () {
  ctx.clearRect(0, 0, cvs.width, cvs.height)

  axes.drawFrame(ctx)
  axes.drawBoard(ctx)

  axes.drawSeries(ctx)
  axes.drawPoints(ctx)

  drawFrame(ctx, RIGHT_X, AXES_Y, CONTROLS_DEPTH, AXES_HEIGHT)
  drawFrame(ctx, AXES_X, BOTTOM_Y, AXES_WIDTH, CONTROLS_DEPTH)

  buttons.forEach(button => button.drawIt(ctx, framesLeft > 0))
  settingSliders.forEach(slider => slider.drawIt(ctx))
}

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT, redraw: render })

// runs the step once a frame for the given number of frames,
// the buttons are blocked meanwhile
function animate (step, frames) {
  framesLeft = frames

  function frame () {
    step()
    framesLeft--

    render()

    if (framesLeft > 0) window.requestAnimationFrame(frame)
  }

  frame()
}

function targetOnClick (event) {
  // a drag that starts on a slider does not catch the points on its way;
  // a click on a slider sets its value at once
  sliderDrag = grabSettings(event)

  if (sliderDrag !== undefined) {
    window.requestAnimationFrame(render)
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
  if (sliderDrag !== undefined) {
    sliderDrag.move(event)
    window.requestAnimationFrame(render)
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
  sliderDrag = undefined

  target = undefined
  isTargetOn = false
}
