import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { makeDraggable } from '../../common/pointer.js'
import { Slider, grabSlider } from '../../common/slider.js'
import { FPS, Circle } from './core.js'

const BOXWIDTH = 656
const BOXHEIGHT = 500

const { cvs, ctx } = setupCanvas('boxCanvas', BOXWIDTH, BOXHEIGHT)

// the outer circle has the colors set by the sliders, the middle one mixes
// every two neighbouring sectors of it, the inner disc mixes all of them
const outer = new Circle({ x: 250, y: 250, radius: 240, sectors: 3 })
const middle = new Circle({ x: 250, y: 250, radius: 110, angle: Math.PI / 3, sectors: 3 })
const inner = new Circle({ x: 250, y: 250, radius: 35, sectors: 1 })

// degrees per frame
const speedSlider = new Slider({
  x: 500,
  y: 16,
  height: 468,
  min: 0,
  max: 120,
  value: 1
})

const CHANNELS = [
  { name: 'red', color: 'rgb(255, 0, 0)' },
  { name: 'green', color: 'rgb(0, 255, 0)' },
  { name: 'blue', color: 'rgb(0, 0, 255)' }
]

// a column of three sliders for every outer sector,
// the sectors start red, green and blue
const sectorSliders = outer.colors.map((_, sector) =>
  CHANNELS.map((channel, i) => new Slider({
    x: 539 + i * 34,
    y: 16 + sector * 158,
    height: 152,
    min: 0,
    max: 255,
    value: i === sector ? 255 : 0,
    color: channel.color
  }))
)

const sliders = [speedSlider, ...sectorSliders.flat()]

makeDraggable(cvs, grabSlider(sliders))

const fps = new FPS(10, 45, 4)

function mixColors () {
  outer.colors.forEach((color, sector) => {
    sectorSliders[sector].forEach((slider, i) => {
      color[CHANNELS[i].name] = slider.value
    })
  })

  middle.colors.forEach((color, i) => {
    color.setMax(outer.colors[i], outer.colors[(i + 1) % 3])
  })

  inner.colors[0].setMax(...middle.colors)
}

animate((dt) => {
  fps.evolveIt(dt)

  mixColors()

  outer.rotate(speedSlider.value)
  middle.rotate(speedSlider.value)

  ctx.clearRect(0, 0, BOXWIDTH, BOXHEIGHT)

  for (const obj of [fps, outer, middle, inner, ...sliders]) {
    obj.drawIt(ctx)
  }
}, Infinity) // the frame counter needs the real dt, it handles pauses itself
