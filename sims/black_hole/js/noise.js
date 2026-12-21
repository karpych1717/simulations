import { drawCTX } from './canvas_setup.js'
import { WIDTH, HEIGHT, PADDING, BLOCK, DT } from './parameters.js'

// the black hole is black & white noise that slowly changes:
// value noise in three dimensions, x and y on the scene and z in time, cut
// by a threshold; it is counted in the blocks of the noise, BLOCK x BLOCK px

const COLS = WIDTH / BLOCK
const ROWS = HEIGHT / BLOCK

// the biggest blobs are about 32 px across, in blocks; each next octave
// is twice smaller and twice weaker
const SCALE = 32 / BLOCK
const OCTAVES = 3

// how fast it changes, in the biggest blobs per second;
// the smaller ones change faster, by their size
const CHANGE = 0.3

// it turns slowly as a whole: 1 degree per second, in radians per frame
const ROTATION_STEP = Math.PI / 180 * DT / 1000

// the noise is from 0 to 1, a block above the threshold is white:
// 0.5 makes about half of them white, this one about 30%
const THRESHOLD = 0.566

// a shuffled 0..255, twice, for hashing the lattice points; the values
// at the points are its own values, evenly spread from 0 to 1, so the
// share of white does not depend on the shuffle
const perm = new Uint8Array(512)
{
  const p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
}

const smooth = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + t * (b - a)

// the random values at the 8 lattice points around the point,
// smoothly mixed; from 0 to 1
function valueNoise (x, y, z) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)

  const u = smooth(x - xi)
  const v = smooth(y - yi)
  const w = smooth(z - zi)

  const x0 = perm[xi & 255]
  const x1 = perm[(xi + 1) & 255]
  const y0 = yi & 255
  const y1 = (yi + 1) & 255
  const z0 = zi & 255
  const z1 = (zi + 1) & 255

  const x0y0 = perm[x0 + y0]
  const x1y0 = perm[x1 + y0]
  const x0y1 = perm[x0 + y1]
  const x1y1 = perm[x1 + y1]

  const near = mix(
    mix(perm[x0y0 + z0], perm[x1y0 + z0], u),
    mix(perm[x0y1 + z0], perm[x1y1 + z0], u),
    v
  )
  const far = mix(
    mix(perm[x0y0 + z1], perm[x1y0 + z1], u),
    mix(perm[x0y1 + z1], perm[x1y1 + z1], u),
    v
  )

  return mix(near, far, w) / 255
}

// the sum of the octaves is up to this, so it is divided by it
const AMPLITUDES = 2 - 2 ** (1 - OCTAVES)

const grid = new OffscreenCanvas(COLS, ROWS)
const gridCTX = grid.getContext('2d')
const blocks = gridCTX.createImageData(COLS, ROWS)
const blocks32 = new Uint32Array(blocks.data.buffer)

const WHITE = 0xffffffff
const BLACK = 0xff000000

let angle = 0
let time = 0 // s

// draws over the square around the disc of the radius, the caller
// clips it to the disc; only the blocks in the square are counted
function drawNoise (radius) {
  angle += ROTATION_STEP
  time += DT / 1000

  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  const half = radius / BLOCK + 1
  const fromCol = Math.max(0, Math.floor(COLS / 2 - half))
  const toCol = Math.min(COLS, Math.ceil(COLS / 2 + half))
  const fromRow = Math.max(0, Math.floor(ROWS / 2 - half))
  const toRow = Math.min(ROWS, Math.ceil(ROWS / 2 + half))

  for (let row = fromRow; row < toRow; row++) {
    for (let col = fromCol; col < toCol; col++) {
      // from the center, in blocks, turned
      const dx = col + 0.5 - COLS / 2
      const dy = row + 0.5 - ROWS / 2
      const x = cos * dx - sin * dy
      const y = sin * dx + cos * dy

      let sum = 0
      let amplitude = 1
      let frequency = 1

      for (let octave = 0; octave < OCTAVES; octave++) {
        // the octaves are moved apart, so they are not alike at the center
        sum += amplitude * valueNoise(
          x * frequency / SCALE + 37 * octave,
          y * frequency / SCALE + 71 * octave,
          time * frequency * CHANGE
        )
        amplitude /= 2
        frequency *= 2
      }

      blocks32[row * COLS + col] = sum / AMPLITUDES > THRESHOLD ? WHITE : BLACK
    }
  }

  gridCTX.putImageData(blocks, 0, 0)

  drawCTX.save()
  drawCTX.imageSmoothingEnabled = false
  drawCTX.drawImage(grid, PADDING, PADDING, WIDTH, HEIGHT)
  drawCTX.restore()
}

export { drawNoise }
