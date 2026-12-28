import { PADDING } from '../../common/layout.js'
import { backCTX } from './canvas_setup.js'
import { HEIGHT, WIDTH } from './parameters.js'

// gravitational lensing of the background picture, pixel by pixel,
// each from four points; it is counted in the pixels of the picture,
// which is the scene on the canvas, PADDING from its corner

// the front moves at a constant speed: from the very center
// to the farthest corner it would take this long, ms
const SWEEP_TIME = 5000

const PIXELS = WIDTH * HEIGHT

// the center of the picture, where the black hole sits
const MIDDLE_X = WIDTH / 2
const MIDDLE_Y = HEIGHT / 2

// from the center of the picture to the center of the pixel
const dxOf = (i) => i % WIDTH + 0.5 - MIDDLE_X
const dyOf = (i) => Math.floor(i / WIDTH) + 0.5 - MIDDLE_Y

const dist = new Float32Array(PIXELS)
for (let i = 0; i < PIXELS; i++) dist[i] = Math.hypot(dxOf(i), dyOf(i))

// the pixels sorted by the distance from the center,
// so the front visits each one once and never scans the whole picture
const order = new Uint32Array(PIXELS).map((_, i) => i).sort((a, b) => dist[a] - dist[b])

// px/ms
const FRONT_SPEED = dist[order[PIXELS - 1]] / SWEEP_TIME

const lens = {
  source: null, // original picture, 32-bit pixels
  shown: null, // what is on the canvas now
  shown32: null,

  thetaE: null, // Einstein radius the front is spreading
  thetaE2: 0, // squared
  front: 0, // front radius
  next: PIXELS // the place in the order of the first pixel beyond the front
}

// a new background is lensed at once: the Einstein radius has not changed,
// so no wave goes, and a wave on its way ends at once
function setLensSource (image) {
  backCTX.clearRect(PADDING, PADDING, WIDTH, HEIGHT)
  backCTX.drawImage(image, PADDING, PADDING)

  lens.shown = backCTX.getImageData(PADDING, PADDING, WIDTH, HEIGHT)
  lens.shown32 = new Uint32Array(lens.shown.data.buffer)
  lens.source = lens.shown32.slice()

  // the first picture is lensed by the wave of the first step
  if (lens.thetaE === null) return

  for (let i = 0; i < PIXELS; i++) paintPixel(i)
  lens.next = PIXELS
  backCTX.putImageData(lens.shown, PADDING, PADDING)
}

// a resized canvas is cleared: the picture is put back as it was
function repaintLens () {
  if (lens.shown !== null) backCTX.putImageData(lens.shown, PADDING, PADDING)
}

// called every frame: a change of the Einstein radius (the mass or the
// strength of the lensing) restarts the front from the disc edge, it repaints
// the picture on its way; beyond the front the picture stays lensed
// by the previous radius; dt is in ms
function lensStep (einsteinRadius, discRadius, dt) {
  if (lens.source === null) return

  if (einsteinRadius !== lens.thetaE) {
    lens.thetaE = einsteinRadius
    lens.thetaE2 = einsteinRadius ** 2
    // pixels under the disc are repainted at once, unseen,
    // so they are right if the disc shrinks later
    lens.front = discRadius
    lens.next = 0
  }

  if (lens.next === PIXELS) return

  lens.front += FRONT_SPEED * dt

  while (lens.next < PIXELS && dist[order[lens.next]] <= lens.front) {
    paintPixel(order[lens.next])
    lens.next++
  }

  backCTX.putImageData(lens.shown, PADDING, PADDING)
}

// lens equation: the light seen at distance r from the center left the
// source at r - thetaE^2 / r and was bent outwards by the mass,
// so the picture looks pushed away from the center; inside the Einstein
// ring it is less than 0: the light came from the other side of the center;
// the point takes the color of the source pixel there
function sourceColor (dx, dy) {
  const k = 1 - lens.thetaE2 / (dx * dx + dy * dy)

  const sx = Math.floor(MIDDLE_X + k * dx)
  const sy = Math.floor(MIDDLE_Y + k * dy)

  const inside = sx >= 0 && sx < WIDTH && sy >= 0 && sy < HEIGHT

  // transparent outside the picture: the canvas background shows through
  return inside ? lens.source[sy * WIDTH + sx] : 0
}

// four points of the pixel, a quarter of a pixel from its center, so
// never at the center of the picture: their average smooths the edges
// of the bent lines
const SUBPIXELS = [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]

// the colors count by their opacity, so a transparent point does not
// darken the others; the bytes of a pixel are r, g, b, a, and the browsers
// run on little-endian machines: a is the highest byte of the number
function paintPixel (i) {
  const dx = dxOf(i)
  const dy = dyOf(i)

  let a = 0
  let r = 0
  let g = 0
  let b = 0

  for (const [ox, oy] of SUBPIXELS) {
    const color = sourceColor(dx + ox, dy + oy)
    const alpha = color >>> 24

    a += alpha
    r += (color & 255) * alpha
    g += (color >>> 8 & 255) * alpha
    b += (color >>> 16 & 255) * alpha
  }

  lens.shown32[i] = a === 0 ? 0 : (
    Math.round(a / 4) << 24 |
    Math.round(b / a) << 16 |
    Math.round(g / a) << 8 |
    Math.round(r / a)
  ) >>> 0
}

export { lensStep, repaintLens, setLensSource }
