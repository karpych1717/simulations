import { drawBinIcon } from '../../common/bin_icon.js'
import { GAP, PADDING } from '../../common/layout.js'
import { Panel } from '../../common/panel.js'
import { drawPauseIcon } from '../../common/pause_icon.js'
import { ChargedBall, KINDS } from './balls.js'
import { FIELD_SIZE, field } from './field.js'

// the panels are squares, one after another they are as long as the field.
// Their edges are at whole pixels, so some are a pixel longer
const PANELS_NUMBER = KINDS.length + 2
const PANEL_SIZE = Math.round(FIELD_SIZE / PANELS_NUMBER)

const panelEdge = (i) => Math.round(i * FIELD_SIZE / PANELS_NUMBER)

const squarePanel = (i, drawPicture) => new Panel({
  box: field,
  width: PANEL_SIZE,
  from: panelEdge(i),
  length: panelEdge(i + 1) - panelEdge(i),
  drawPicture
})

// the balls to drag into the field
const palette = KINDS.map((kind, i) => ({
  kind,
  panel: squarePanel(i, (ctx, cx, cy) => new ChargedBall(cx, cy, kind).drawIt(ctx))
}))

// isOnPause: a function
const makePauseButton = (isOnPause) => squarePanel(KINDS.length, (ctx, cx, cy) =>
  drawPauseIcon(ctx, cx, cy, isOnPause())
)

const clearButton = squarePanel(KINDS.length + 1, drawBinIcon)

const SIZE = PADDING + FIELD_SIZE + PADDING
const SIZE_WITH_PANELS = PADDING + FIELD_SIZE + GAP + PANEL_SIZE + PADDING

const LANDSCAPE = [SIZE_WITH_PANELS, SIZE]
const PORTRAIT = [SIZE, SIZE_WITH_PANELS]

export { LANDSCAPE, PORTRAIT, clearButton, makePauseButton, palette }
