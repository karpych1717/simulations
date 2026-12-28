import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { SLIDER_WIDTH, Slider, grabSlider } from '../../common/slider.js'
import { Circle, FPS } from './core.js'

// the sliders are a panel right of the scene, and its copy for a portrait
// screen is under it: the sliders lie there, the min on the left
// (see layout.js): the speed slider, then, 5 px from it, three sliders side
// by side. The circle with its black line ends in the pixel 493: the
// sliders keep 15 px from it, as from the edge of the canvas
const SCENE_SIZE = 500
const PANEL_FROM = 509
const SECTORS_FROM = PANEL_FROM + SLIDER_WIDTH + 5
const SIZE_WITH_PANEL = SECTORS_FROM + 3 * SLIDER_WIDTH + 15

const LANDSCAPE = [SIZE_WITH_PANEL, SCENE_SIZE]
const PORTRAIT = [SCENE_SIZE, SIZE_WITH_PANEL]

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

// the outer circle has the colors set by the sliders, the middle one mixes
// every two neighbouring sectors of it, the inner disc mixes all of them
const outer = new Circle({ x: 250, y: 250, radius: 240, sectors: 3 })
const middle = new Circle({ x: 250, y: 250, radius: 110, angle: Math.PI / 3, sectors: 3 })
const inner = new Circle({ x: 250, y: 250, radius: 35, sectors: 1 })

// along the panel the sliders of the three sectors with 6 px between them
// are as long as the speed slider
const SLIDERS_FROM = 16
const SECTOR_LENGTH = 152
const SECTOR_STEP = SECTOR_LENGTH + 6
const SPEED_LENGTH = 2 * SECTOR_STEP + SECTOR_LENGTH

// degrees per frame
const speedSlider = new Slider({
  vertical: { x: PANEL_FROM, y: SLIDERS_FROM, length: SPEED_LENGTH },
  horizontal: { x: SLIDERS_FROM, y: PANEL_FROM, length: SPEED_LENGTH },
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
    vertical: {
      x: SECTORS_FROM + i * SLIDER_WIDTH,
      y: SLIDERS_FROM + sector * SECTOR_STEP,
      length: SECTOR_LENGTH
    },
    horizontal: {
      x: SLIDERS_FROM + sector * SECTOR_STEP,
      y: SECTORS_FROM + i * SLIDER_WIDTH,
      length: SECTOR_LENGTH
    },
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
