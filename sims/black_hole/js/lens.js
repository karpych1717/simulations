import { backCTX } from './canvasSetup.js'
import { WIDTH, HEIGHT, CX, CY, BLOCK, DT } from './parameters.js'

// gravitational lensing of the background picture,
// it moves whole blocks and keeps the pixel look

// Einstein radius as a fraction of the gravitational radius:
// 1 makes a full Einstein ring around the disc, less is gentler
const LENS_STRENGTH = 0.6

// the front moves at a constant speed: from the very center
// to the farthest corner it would take this long, ms
const SWEEP_TIME = 5000

// blocks sorted by the distance from the center,
// so the front visits each one once and never scans the whole grid
const blocks = []
for (let y = 0; y < HEIGHT; y += BLOCK) {
  for (let x = 0; x < WIDTH; x += BLOCK) {
    const dx = x + BLOCK / 2 - CX
    const dy = y + BLOCK / 2 - CY
    const r2 = dx * dx + dy * dy

    blocks.push({ x, y, dx, dy, r2, dist: Math.sqrt(r2) })
  }
}
blocks.sort((a, b) => a.dist - b.dist)

const FRONT_STEP = blocks[blocks.length - 1].dist * DT / SWEEP_TIME

const lens = {
  source: null, // original picture, 32-bit pixels
  shown: null, // what is on the canvas now
  shown32: null,

  grav: null, // gravitational radius the front is spreading
  thetaE2: 0, // squared Einstein radius for it
  front: 0, // front radius
  next: blocks.length // first block beyond the front
}

function setLensSource (image) {
  backCTX.drawImage(image, 0, 0)

  lens.shown = backCTX.getImageData(0, 0, WIDTH, HEIGHT)
  lens.shown32 = new Uint32Array(lens.shown.data.buffer)
  lens.source = lens.shown32.slice()
}

// called every frame: a change of the gravitational radius restarts
// the front from the disc edge, it repaints the picture on its way;
// beyond the front the picture stays lensed by the previous radius
function lensStep (gravRadius, discRadius) {
  if (lens.source === null) return

  if (gravRadius !== lens.grav) {
    lens.grav = gravRadius
    lens.thetaE2 = (LENS_STRENGTH * gravRadius) ** 2
    // blocks under the disc are repainted at once, unseen,
    // so they are right if the disc shrinks later
    lens.front = discRadius
    lens.next = 0
  }

  if (lens.next === blocks.length) return

  lens.front += FRONT_STEP

  while (lens.next < blocks.length && blocks[lens.next].dist <= lens.front) {
    paintBlock(blocks[lens.next])
    lens.next++
  }

  backCTX.putImageData(lens.shown, 0, 0)
}

// lens equation: the light seen at distance r from the center left the
// source at r - thetaE^2 / r and was bent outwards by the mass,
// so the picture looks pushed away from the center
function paintBlock ({ x, y, dx, dy, r2 }) {
  const k = r2 > 0 ? 1 - lens.thetaE2 / r2 : 1

  const sx = Math.floor((CX + k * dx) / BLOCK) * BLOCK
  const sy = Math.floor((CY + k * dy) / BLOCK) * BLOCK

  const inside = sx >= 0 && sx < WIDTH && sy >= 0 && sy < HEIGHT

  // transparent outside the picture: the canvas background shows through
  const color = inside ? lens.source[sy * WIDTH + sx] : 0

  for (let row = y; row < y + BLOCK; row++) {
    lens.shown32.fill(color, row * WIDTH + x, row * WIDTH + x + BLOCK)
  }
}

export { setLensSource, lensStep }
