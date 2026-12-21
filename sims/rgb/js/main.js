import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { Slider, grabSlider } from '../../common/slider.js'
import { FPS, Circle } from './core.js'

// the sliders are a panel right of the scene, and its copy for a portrait
// screen is under it: the sliders lie there, the min on the left
// (see layout.js). The circle with its black line ends in the pixel 493:
// the sliders keep 15 px from it, as from the edge of the canvas
const SCENE_SIZE = 500
const PANEL_FROM = 509
const PANEL_WIDTH = 165

const LANDSCAPE = [SCENE_SIZE + PANEL_WIDTH, SCENE_SIZE]
const PORTRAIT = [SCENE_SIZE, SCENE_SIZE + PANEL_WIDTH]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

// the outer circle has the colors set by the sliders, the middle one mixes
// every two neighbouring sectors of it, the inner disc mixes all of them
const outer = new Circle({ x: 250, y: 250, radius: 240, sectors: 3 })
const middle = new Circle({ x: 250, y: 250, radius: 110, angle: Math.PI / 3, sectors: 3 })
const inner = new Circle({ x: 250, y: 250, radius: 35, sectors: 1 })

// degrees per frame
const speedSlider = new Slider({
  vertical: { x: PANEL_FROM, y: 16, length: 468 },
  horizontal: { x: 16, y: PANEL_FROM, length: 468 },
  min: 0,
  max: 120,
  value: 1
})

const CHANNELS = [
  { name: 'red', color: 'rgb(255, 0, 0)' },
  { name: 'green', color: 'rgb(0, 255, 0)' },
  { name: 'blue', color: 'rgb(0, 0, 255)' }
]

// three sliders side by side for every outer sector, the sectors one under
// another, and the other way round under the scene;
// the sectors start red, green and blue
const sectorSliders = outer.colors.map((_, sector) =>
  CHANNELS.map((channel, i) => new Slider({
    vertical: { x: PANEL_FROM + 39 + i * 34, y: 16 + sector * 158, length: 152 },
    horizontal: { x: 16 + sector * 158, y: PANEL_FROM + 39 + i * 34, length: 152 },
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

  ctx.clearRect(0, 0, cvs.width, cvs.height)

  for (const obj of [fps, outer, middle, inner, ...sliders]) {
    obj.drawIt(ctx)
  }
}, Infinity) // the frame counter needs the real dt, it handles pauses itself
