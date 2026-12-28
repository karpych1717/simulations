import { darkColor, lineColor, textColor } from '../../common/colors.js'
import { font } from '../../common/font.js'
import { isInside } from '../../common/geometry.js'
import { SLIDER_BACK, SLIDER_WIDTH, Slider, grabSlider } from '../../common/slider.js'
import { axes, drawFrame } from './axes.js'
import { MAX_HARMONICS } from './curves.js'

// the controls are a block in the same frame as the axes, right of them and
// as high; its copy for a portrait screen is under the axes and as wide
// (see layout.js). Across the block there are the buttons, then the sliders
const BLOCK_GAP = 20
const PADDING = 12

const BUTTON_SIZE = 56
const BUTTON_STEP = BUTTON_SIZE + 8

const SLIDERS_FROM = PADDING + BUTTON_SIZE + 20
const SLIDER_STEP = SLIDER_WIDTH + 16

const DEPTH = SLIDERS_FROM + 2 * SLIDER_STEP + SLIDER_WIDTH + PADDING

const right = {
  x: axes.x + axes.width + BLOCK_GAP,
  y: axes.y,
  width: DEPTH,
  height: axes.height
}
const bottom = {
  x: axes.x,
  y: axes.y + axes.height + BLOCK_GAP,
  width: axes.width,
  height: DEPTH
}

// the canvas: the same margin on all its sides
const LANDSCAPE = [right.x + right.width + axes.x, axes.y + axes.height + axes.y]
const PORTRAIT = [axes.x + axes.width + axes.x, bottom.y + bottom.height + axes.y]

// it has either a text or an icon, a function from icons.js
class Button {
  // i is its number in the column on the right and in the row at the bottom
  constructor (i, { text, icon, click }) {
    const size = { width: BUTTON_SIZE, height: BUTTON_SIZE }

    this.places = [
      { x: right.x + PADDING, y: right.y + PADDING + i * BUTTON_STEP, ...size },
      { x: bottom.x + PADDING + i * BUTTON_STEP, y: bottom.y + PADDING, ...size }
    ]

    this.text = text
    this.icon = icon
    this.click = click
  }

  isUnder ({ offsetX, offsetY }) {
    return this.places.some(place => isInside(place, offsetX, offsetY))
  }

  // a blocked button is covered with a transparent dark square
  drawIt (ctx, isBlocked) {
    for (const { x, y, width, height } of this.places) {
      ctx.fillStyle = SLIDER_BACK
      ctx.fillRect(x, y, width, height)

      this.drawFace(ctx, x + width / 2, y + height / 2)

      if (isBlocked) {
        ctx.fillStyle = darkColor(0.6)
        ctx.fillRect(x, y, width, height)
      }
    }
  }

  drawFace (ctx, cx, cy) {
    ctx.save()

    if (this.icon !== undefined) {
      ctx.lineCap = 'round'
      this.icon(ctx, cx, cy)
    } else {
      ctx.fillStyle = textColor()
      ctx.font = font(24)
      // in the middle, at least 8 px from the edges
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.text, cx, cy, BUTTON_SIZE - 16)
    }

    ctx.restore()
  }
}

// the sliders fit in the block with their texts: a vertical one has the value
// above it (23 px) and the label under it (30 px), a horizontal one has
// the label on the left (30 px) and the value on the right (48 px)
const settingSlider = (i, options) => new Slider({
  vertical: {
    x: right.x + SLIDERS_FROM + i * SLIDER_STEP,
    y: right.y + PADDING + 23,
    length: right.height - 2 * PADDING - 23 - 30
  },
  horizontal: {
    x: bottom.x + PADDING + 30,
    y: bottom.y + SLIDERS_FROM + i * SLIDER_STEP,
    length: bottom.width - 2 * PADDING - 30 - 48
  },
  color: lineColor(),
  showValue: true,
  ...options
})

const chanceSlider = settingSlider(0, { label: '%', min: 0, max: 100, value: 1 })
const sizeSlider = settingSlider(1, {
  label: 'S', min: 0, max: Math.PI, step: 0.01, value: Math.PI / 10
})
const harmonicsSlider = settingSlider(2, { label: 'N', min: 0, max: MAX_HARMONICS, value: 4 })

const sliders = [chanceSlider, sizeSlider, harmonicsSlider]

// for makeDraggable
const grabSetting = grabSlider(sliders)

// what the sliders say, for the curves (see curves.js)
const settings = () => ({
  chance: chanceSlider.value / 100,
  size: sizeSlider.value,
  harmonics: harmonicsSlider.value
})

function drawControls (ctx, buttons, areBlocked) {
  drawFrame(ctx, right)
  drawFrame(ctx, bottom)

  for (const button of buttons) button.drawIt(ctx, areBlocked)
  for (const slider of sliders) slider.drawIt(ctx)
}

export { Button, LANDSCAPE, PORTRAIT, drawControls, grabSetting, settings }
