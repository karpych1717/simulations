import { Slider, grabSlider } from '../../common/slider.js'
import { makeDraggable } from '../../common/pointer.js'
import { fitToScreen } from '../../common/layout.js'
import { backCVS, drawCVS, drawCTX } from './canvas_setup.js'
import { WIDTH, HEIGHT, PADDING, GAP, PANEL_WIDTH, CX, CY, LANDSCAPE, PORTRAIT, DT } from './parameters.js'
import { lensStep, setLensSource, repaintLens } from './lens.js'

const run = () => setInterval(render, DT)

// at the max radius the disc is 10 px from the edges of the scene
const MIN_RADIUS = 5
const MAX_RADIUS = 240

function loadImage (src) {
  const image = new window.Image()
  image.src = src
  return image
}

// the lensed background: three pictures of space or a grid, the bending
// is clearer on it; each has a button that shows a piece of it at half size:
// a pixel of the button is the average of 2 x 2 pixels of the piece. The grid
// piece starts at an odd pixel: a 2 px line takes whole squares, the line
// on the button is a sharp 1 px one
const backgrounds = [
  { picture: loadImage('./img/orion_nebula.png'), pieceX: 180, pieceY: 168 },
  { picture: loadImage('./img/ngc6357_nebula.png'), pieceX: 197, pieceY: 197 },
  { picture: loadImage('./img/extreme_deep_field.png'), pieceX: 150, pieceY: 180 },
  { picture: loadImage('./img/grid.png'), pieceX: 197, pieceY: 197 }
]
let background = 0

// unless another one is chosen while it loads
backgrounds[0].picture.onload = () => {
  if (background === 0) setLensSource(backgrounds[0].picture)
}

// the panel is as high as the scene, its copy under the scene as wide
const PANEL_X = PADDING + WIDTH + GAP
const PANEL_Y = PADDING + HEIGHT + GAP

// four small squares, two by two, as wide as the panel together: in its
// bottom corner, under the slider frames; in the copy of the panel in the
// right corner, right of them. The frame of the chosen one is brighter
const BUTTON_GAP = 6
const BUTTON_SIZE = (PANEL_WIDTH - BUTTON_GAP) / 2
const BUTTONS_CORNERS = [
  { x: PANEL_X, y: PADDING + HEIGHT - PANEL_WIDTH },
  { x: PADDING + WIDTH - PANEL_WIDTH, y: PANEL_Y }
]

// the corner of the button of background i in the buttons at the corner
const buttonCorner = ({ x, y }, i) => ({
  x: x + (i % 2) * (BUTTON_SIZE + BUTTON_GAP),
  y: y + Math.floor(i / 2) * (BUTTON_SIZE + BUTTON_GAP)
})

// the background of the button under the pointer, -1 if none
function buttonUnder (event) {
  return backgrounds.findIndex((_, i) => BUTTONS_CORNERS.some(corner => {
    const { x, y } = buttonCorner(corner, i)

    return (
      event.offsetX >= x && event.offsetX <= x + BUTTON_SIZE &&
      event.offsetY >= y && event.offsetY <= y + BUTTON_SIZE
    )
  }))
}

function chooseBackground (i) {
  // a picture is chosen when it is loaded
  if (i === background || !backgrounds[i].picture.complete) return

  background = i
  setLensSource(backgrounds[i].picture)
}

function drawButtons (ctx) {
  ctx.imageSmoothingEnabled = true
  ctx.lineWidth = 1

  backgrounds.forEach(({ picture, pieceX, pieceY }, i) => {
    // the frames are drawn as the frame of the scene, the chosen one brighter
    ctx.strokeStyle = i === background ? 'Turquoise' : 'DarkCyan'

    for (const corner of BUTTONS_CORNERS) {
      const { x, y } = buttonCorner(corner, i)

      ctx.drawImage(picture, pieceX, pieceY, 2 * BUTTON_SIZE, 2 * BUTTON_SIZE, x, y, BUTTON_SIZE, BUTTON_SIZE)
      ctx.strokeRect(x, y, BUTTON_SIZE, BUTTON_SIZE)
    }
  })
}

// three frames side by side, the labels need 36 px: standing, the frames go
// from the top of the panel, the labels between them and the buttons; lying,
// the labels go first, and the frames end 16 px before the buttons
const sliderPlaces = (i) => ({
  vertical: {
    x: PANEL_X + 39 * i,
    y: PADDING,
    length: HEIGHT - PANEL_WIDTH - 36
  },
  horizontal: {
    x: PADDING + 36,
    y: PANEL_Y + 39 * i,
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

// gravitational radius is proportional to mass,
// so the two are treated as one; in the color of the grid lines,
// the mass bends them
const gravSlider = new Slider({
  ...sliderPlaces(1),
  min: MIN_RADIUS,
  max: MAX_RADIUS,
  value: 150,
  color: '#95b0e0',
  label: 'm'
})

// the strength of the lensing: the Einstein radius as a fraction of the
// gravitational radius; below 1 the Einstein ring is under the disc of
// a black hole, at 1 at its edge, above 1 out of it; 0 bends nothing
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

function render () {
  const real = realSlider.value
  const grav = gravSlider.value
  const isBlackHole = real < grav

  // a slider at its min hides its circles, and the mass at its min does not
  // bend the light; a black hole is bigger than the body, so its radius
  // is never the min
  const hasBody = real > MIN_RADIUS
  const hasMass = grav > MIN_RADIUS

  // the Einstein radius; the visible disc is the black hole or the body
  lensStep(hasMass ? lensSlider.value * grav : 0, isBlackHole ? grav : real)

  const { body: bodyColor, edge: edgeColor } = objectColors(real)

  realSlider.color = edgeColor

  drawCTX.clearRect(0, 0, drawCVS.width, drawCVS.height)

  if (isBlackHole) {
    drawDisc(grav, discGradient(grav, 'black', HOLE_EDGE))
    // the body under the black hole is only a circle in the color of its edge
    if (hasBody) drawCircle(real, bodyColor)
  } else if (hasBody) {
    // the body has no edge: the edge color in the center, the body color
    // at the edge
    drawDisc(real, discGradient(real, edgeColor, bodyColor))
    if (hasMass) drawCircle(grav, 'white')
  }

  // the frame of the scene
  drawCTX.strokeStyle = 'DarkCyan'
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

export { run }
