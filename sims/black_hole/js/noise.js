import { drawCTX } from './canvasSetup.js'
import { WIDTH, HEIGHT, CX, CY, BLOCK, DT } from './parameters.js'

// the black hole is two layers of black & white noise
// turning in opposite directions

// 1 degree per second, in radians per frame
const ROTATION_STEP = Math.PI / 180 * DT / 1000
let angle = 0

// 2x2 tiling, so any random WIDTH x HEIGHT window fits inside
const texture = new OffscreenCanvas(2 * WIDTH, 2 * HEIGHT)

function setNoiseSource (image) {
  const ctx = texture.getContext('2d')

  ctx.drawImage(image, 0, 0)
  ctx.drawImage(image, WIDTH, 0)
  ctx.drawImage(image, 0, HEIGHT)
  ctx.drawImage(image, WIDTH, HEIGHT)
}

// random window position in the texture, aligned to the blocks
function randomOffset () {
  return {
    sx: BLOCK * Math.round(Math.random() * WIDTH / BLOCK),
    sy: BLOCK * Math.round(Math.random() * HEIGHT / BLOCK)
  }
}

// chosen once, so the layers have different textures but don't flicker
const lowerOffset = randomOffset()
let upperOffset = randomOffset()
while (upperOffset.sx === lowerOffset.sx && upperOffset.sy === lowerOffset.sy) {
  upperOffset = randomOffset()
}

// draws over the whole scene, the caller clips it to the disc
function drawNoise () {
  angle += ROTATION_STEP

  drawCTX.save()

  // no smoothing: pure black & white, so 'difference' works as XOR
  drawCTX.imageSmoothingEnabled = false

  drawLayer(lowerOffset, angle)

  drawCTX.globalCompositeOperation = 'difference'
  drawLayer(upperOffset, -angle)

  drawCTX.restore()
}

// WIDTH x HEIGHT window of the texture, rotated around the scene center
function drawLayer ({ sx, sy }, angle) {
  drawCTX.translate(CX, CY)
  drawCTX.rotate(angle)
  drawCTX.drawImage(texture, sx, sy, WIDTH, HEIGHT, -WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT)
  drawCTX.resetTransform()
}

export { setNoiseSource, drawNoise }
