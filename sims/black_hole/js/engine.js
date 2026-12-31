import { animate } from '../../common/clock.js'
import { lineColor, textColor } from '../../common/colors.js'
import { isInside } from '../../common/geometry.js'
import { loadImage } from '../../common/images.js'
import { GAP, PADDING, fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { Slider, grabSlider } from '../../common/slider.js'
import { backCVS, drawCTX, drawCVS } from './canvas_setup.js'
import { lensStep, repaintLens, setLensSource } from './lens.js'
import {
  CX, CY, HEIGHT, LANDSCAPE, PANEL_WIDTH, PORTRAIT, SLIDER_STEP, WIDTH
} from './parameters.js'

// at the max radius the disc is 10 px from the edges of the scene
const MIN_RADIUS = 5
const MAX_RADIUS = 240

// the lensed backgrounds, the bending is the clearest on the grid. A button of
// each one shows a piece of it, from pieceX and pieceY, at half size. The piece
// of the grid starts at an odd pixel, so that its 2 px lines become sharp 1 px
// ones
const backgrounds = [
  { picture: loadImage('./img/orion_nebula.png'), pieceX: 180, pieceY: 168 },
  { picture: loadImage('./img/ngc6357_nebula.png'), pieceX: 197, pieceY: 197 },
  { picture: loadImage('./img/extreme_deep_field.png'), pieceX: 150, pieceY: 180 },
  { picture: loadImage('./img/grid.png'), pieceX: 197, pieceY: 197 }
]
let background = 0

backgrounds[0].picture.onload = () => setLensSource(backgrounds[0].picture)

// the panel is as high as the scene, its copy under the scene as wide
const PANEL_X = PADDING + WIDTH + GAP
const PANEL_Y = PADDING + HEIGHT + GAP

// four small squares, two by two, as wide as the panel together: at its bottom,
// and in its copy at the right end
const BUTTON_GAP = 6
const BUTTON_SIZE = (PANEL_WIDTH - BUTTON_GAP) / 2
const BUTTONS_CORNERS = [
  { x: PANEL_X, y: PADDING + HEIGHT - PANEL_WIDTH },
  { x: PADDING + WIDTH - PANEL_WIDTH, y: PANEL_Y }
]

// the button of background i in both places
const buttonPlaces = (i) => BUTTONS_CORNERS.map(({ x, y }) => ({
  x: x + (i % 2) * (BUTTON_SIZE + BUTTON_GAP),
  y: y + Math.floor(i / 2) * (BUTTON_SIZE + BUTTON_GAP),
  width: BUTTON_SIZE,
  height: BUTTON_SIZE
}))

// the background of the button under the pointer, -1 if none
const buttonUnder = ({ offsetX, offsetY }) => backgrounds.findIndex((_, i) =>
  buttonPlaces(i).some(place => isInside(place, offsetX, offsetY))
)

function chooseBackground (i) {
  if (i === background) return

  background = i
  setLensSource(backgrounds[i].picture)
}

function drawButtons (ctx) {
  ctx.imageSmoothingEnabled = true
  ctx.lineWidth = 1

  backgrounds.forEach(({ picture, pieceX, pieceY }, i) => {
    ctx.strokeStyle = i === background ? 'Turquoise' : lineColor()

    for (const { x, y, width, height } of buttonPlaces(i)) {
      ctx.drawImage(picture, pieceX, pieceY, 2 * width, 2 * height, x, y, width, height)
      ctx.strokeRect(x, y, width, height)
    }
  })
}

// three frames side by side. The labels need 36 px: under the standing ones,
// before the buttons, and left of the lying ones, that end 16 px before the
// buttons
const sliderPlaces = (i) => ({
  vertical: {
    x: PANEL_X + i * SLIDER_STEP,
    y: PADDING,
    length: HEIGHT - PANEL_WIDTH - 36
  },
  horizontal: {
    x: PADDING + 36,
    y: PANEL_Y + i * SLIDER_STEP,
    length: WIDTH - 36 - 16 - PANEL_WIDTH
  }
})

const realSlider = new Slider({
  ...sliderPlaces(0),
  min: MIN_RADIUS,
  max: MAX_RADIUS,
  value: 100,
  label: 'r'
})

// the gravitational radius is proportional to the mass, so the two are treated
// as one. It has the color of the lines of the grid, as it bends them
const gravSlider = new Slider({
  ...sliderPlaces(1),
  min: MIN_RADIUS,
  max: MAX_RADIUS,
  value: 150,
  color: textColor(),
  label: 'm'
})

// the strength of the lensing: the Einstein radius by the gravitational one.
// Below 1 the Einstein ring is under the disc of a black hole, above 1 it is
// out of it
const lensSlider = new Slider({
  ...sliderPlaces(2),
  min: 0,
  max: 1.5,
  step: 0.01,
  value: 0.7,
  color: '#b4a0e0',
  label: 'k'
})

const sliders = [realSlider, gravSlider, lensSlider]

const grabSliders = grabSlider(sliders)

makeDraggable(drawCVS, (event) => {
  const button = buttonUnder(event)

  if (button !== -1) {
    chooseBackground(button)
    return undefined
  }

  return grabSliders(event)
})

// the wrapper of the canvases has 10 px margins
fitToScreen({
  canvases: [backCVS, drawCVS],
  landscape: LANDSCAPE,
  portrait: PORTRAIT,
  around: 20,
  redraw: repaintLens
})

// object color: light blue when small, red when big
const SMALL = { hue: 205, bodyLight: 55, edgeLight: 80 }
const BIG = { hue: 0, bodyLight: 30, edgeLight: 55 }

function objectColors (radius) {
  const relative = (radius - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS)
  const mix = (small, big) => small + relative * (big - small)

  const hue = mix(SMALL.hue, BIG.hue)

  return {
    body: `hsl(${hue}, 70%, ${mix(SMALL.bodyLight, BIG.bodyLight)}%)`,
    edge: `hsl(${hue}, 85%, ${mix(SMALL.edgeLight, BIG.edgeLight)}%)`
  }
}

function render (dt) {
  const real = realSlider.value
  const grav = gravSlider.value
  const isBlackHole = real < grav

  // a slider at its min hides its circles, and the mass at its min does not
  // bend the light; a black hole is bigger than the body, so its radius
  // is never the min
  const hasBody = real > MIN_RADIUS
  const hasMass = grav > MIN_RADIUS

  // the Einstein radius; the visible disc is the black hole or the body
  lensStep(hasMass ? lensSlider.value * grav : 0, isBlackHole ? grav : real, dt)

  const { body: bodyColor, edge: edgeColor } = objectColors(real)

  realSlider.color = edgeColor

  drawCTX.clearRect(0, 0, drawCVS.width, drawCVS.height)

  if (isBlackHole) {
    drawDisc(grav, discGradient(grav, 'black', HOLE_EDGE))
    // the body under the black hole is only a circle
    if (hasBody) drawCircle(real, bodyColor)
  } else if (hasBody) {
    // here the edge color is in the center
    drawDisc(real, discGradient(real, edgeColor, bodyColor))
    if (hasMass) drawCircle(grav, 'white')
  }

  drawCTX.strokeStyle = lineColor()
  drawCTX.lineWidth = 1
  drawCTX.strokeRect(PADDING, PADDING, WIDTH, HEIGHT)

  sliders.forEach(slider => slider.drawIt(drawCTX))
  drawButtons(drawCTX)
}

// every drawing sets its own style, so no save/restore is needed
function circlePath (radius) {
  drawCTX.beginPath()
  drawCTX.arc(CX, CY, radius, 0, 2 * Math.PI)
}

// a circle 10 px wide, its outer edge at the radius
function drawCircle (radius, color) {
  drawCTX.strokeStyle = color
  drawCTX.lineWidth = 10

  circlePath(radius - 5)
  drawCTX.stroke()
}

function drawDisc (radius, color) {
  drawCTX.fillStyle = color

  circlePath(radius)
  drawCTX.fill()
}

// a black hole is black in the center and barely dark red at the edge
const HOLE_EDGE = 'rgb(25, 0, 0)'

// from one color in the center of a disc to another at its edge
function discGradient (radius, center, edge) {
  const gradient = drawCTX.createRadialGradient(CX, CY, 0, CX, CY, radius)

  gradient.addColorStop(0, center)
  gradient.addColorStop(1, edge)

  return gradient
}

animate(render)
