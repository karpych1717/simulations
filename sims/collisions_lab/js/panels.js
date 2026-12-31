import { drawBinIcon } from '../../common/bin_icon.js'
import { GAP, PADDING } from '../../common/layout.js'
import { Panel } from '../../common/panel.js'
import { drawPauseIcon } from '../../common/pause_icon.js'
import { Ball } from './balls.js'
import { BOX_SIZE, box } from './box.js'

// new balls are taken from the zone; the pause button and the clear button are
// squares after it
const PANEL_WIDTH = BOX_SIZE / 4
const ZONE_LENGTH = BOX_SIZE - 2 * PANEL_WIDTH

const zone = new Panel({
  box,
  width: PANEL_WIDTH,
  from: 0,
  length: ZONE_LENGTH,
  drawPicture: (ctx, cx, cy) => new Ball(cx, cy).drawIt(ctx)
})

// isOnPause: a function
const makePauseButton = (isOnPause) => new Panel({
  box,
  width: PANEL_WIDTH,
  from: ZONE_LENGTH,
  length: PANEL_WIDTH,
  drawPicture: (ctx, cx, cy) => drawPauseIcon(ctx, cx, cy, isOnPause())
})

const clearButton = new Panel({
  box,
  width: PANEL_WIDTH,
  from: ZONE_LENGTH + PANEL_WIDTH,
  length: PANEL_WIDTH,
  drawPicture: drawBinIcon
})

const SIZE = PADDING + BOX_SIZE + PADDING
const SIZE_WITH_PANEL = PADDING + BOX_SIZE + GAP + PANEL_WIDTH + PADDING

const LANDSCAPE = [SIZE_WITH_PANEL, SIZE]
const PORTRAIT = [SIZE, SIZE_WITH_PANEL]

export { LANDSCAPE, PORTRAIT, clearButton, makePauseButton, zone }
