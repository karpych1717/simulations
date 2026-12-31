import { BRIGHT, PANEL, PANEL_BRIGHT, lineColor, textColor } from '../../../common/colors.js'
import { font } from '../../../common/font.js'
import { isInside } from '../../../common/geometry.js'
import { withoutBar } from '../nature/names.js'
import { MARGIN, SIDE, SIZE } from '../scene/field.js'
import { scene } from '../scene/scene.js'
import { BARYON_SET, ELEMENTARY_SET, HEAVY_SET, MESON_SET, OTHER_SET } from './catalog.js'
import { fillLabel } from './label.js'

// the palette is as wide as the field, from top to bottom:
// - the frame with two rows of tabs, that choose the set of the particles, and
//   a grid of 5 x 4 cells of it;
// - the clear button apart
const FRAME_PADDING = 14
const BUTTON_GAP = 8
const CELL_WIDTH = 84
const TAB_HEIGHT = 28
const CLEAR_HEIGHT = 28
const CLEAR_GAP = 10

const CELL_HEIGHT = 76 // with the quarks of a hadron under its symbol
const LOW_CELL_HEIGHT = 47 // with the symbol only

// the rows of tabs, and the sets by the same numbers
const KINDS = ['елементарні', 'мезони', 'баріони', 'важкі баріони', 'інші']
const SIDES = ['частинки', 'античастинки']
const PALETTES = [ELEMENTARY_SET, MESON_SET, BARYON_SET, HEAVY_SET, OTHER_SET]

// how wide the tabs are to each other: the kinds by the letters of their names,
// with a space around
const KIND_SHARES = KINDS.map(name => name.length + 3)
const SIDE_SHARES = [1, 1]

// a pressed tab puts its value into the key of chosen
function tabRow ({ key, names, shares, x, y }) {
  const sum = (list) => list.reduce((total, share) => total + share, 0)
  const unit = (SIZE - 2 * FRAME_PADDING - (names.length - 1) * BUTTON_GAP) / sum(shares)

  return names.map((name, i) => ({
    tab: { key, value: i },
    name,
    x: x + sum(shares.slice(0, i)) * unit + i * BUTTON_GAP,
    y,
    width: shares[i] * unit,
    height: TAB_HEIGHT
  }))
}

// a copy of the palette:
// - x, y: its top left corner;
// - showsContent: the quarks under the symbols of the hadrons;
// - clearBottom: where the clear button ends, if not at its usual height
function copyAt ({ x, y, cellHeight, showsContent, clearBottom }) {
  const left = x + FRAME_PADDING
  const tabsTop = y + FRAME_PADDING
  const gridTop = tabsTop + 2 * TAB_HEIGHT + BUTTON_GAP + 12
  const frameBottom = gridTop + 4 * cellHeight + 3 * BUTTON_GAP + FRAME_PADDING
  const frame = { x, y, width: SIZE, height: frameBottom - y }
  const clearTop = frameBottom + CLEAR_GAP
  const bottom = clearBottom ?? clearTop + CLEAR_HEIGHT
  const clear = {
    clear: true, name: 'Очистити поле', x, y: clearTop, width: SIZE, height: bottom - clearTop
  }

  const kindsRow = { key: 'kind', names: KINDS, shares: KIND_SHARES, x: left, y: tabsTop }
  const sidesRow = {
    key: 'side', names: SIDES, shares: SIDE_SHARES, x: left, y: tabsTop + TAB_HEIGHT + BUTTON_GAP
  }
  const tabs = [...tabRow(kindsRow), ...tabRow(sidesRow)]

  const sets = PALETTES.map(sides => sides.map(cells => cells.map(cell => ({
    ...cell,
    x: left + cell.column * (CELL_WIDTH + BUTTON_GAP),
    y: gridTop + cell.row * (cellHeight + BUTTON_GAP),
    width: CELL_WIDTH,
    height: cellHeight
  }))))

  return { frame, clear, tabs, sets, showsContent, bottom }
}

// one is right of the field, for a landscape screen, and ends where it does; the
// other is under it, for a portrait one (see ../../../common/layout.js), and
// lower, to fit the screen with the field
const COPIES = [
  copyAt({
    x: SIDE + MARGIN,
    y: MARGIN,
    cellHeight: CELL_HEIGHT,
    showsContent: true,
    clearBottom: SIDE - MARGIN
  }),
  copyAt({ x: MARGIN, y: SIDE + MARGIN, cellHeight: LOW_CELL_HEIGHT, showsContent: false })
]

const PORTRAIT_HEIGHT = COPIES[1].bottom + MARGIN

const PALETTE_FRAMES = COPIES.map(({ frame }) => frame)

const chosen = { kind: 0, side: 0 }

const isChosen = ({ tab }) => tab !== undefined && chosen[tab.key] === tab.value

const chosenSet = ({ sets }) => sets[chosen.kind][chosen.side]

// the clear button, a tab or a cell of the chosen set
const buttonUnder = (x, y) => COPIES
  .flatMap(copy => [copy.clear, ...copy.tabs, ...chosenSet(copy)])
  .find(button => isInside(button, x, y))

// the clear button or a cell, that is for the scene, undefined if nothing: the
// tabs work here. In an overload only the clear button works
function pressPalette (x, y) {
  const button = buttonUnder(x, y)
  if (scene.isOverloaded && !button?.clear) return undefined
  if (button?.tab === undefined) return button

  chosen[button.tab.key] = button.tab.value
  return undefined
}

// where the mouse is over the canvas; a touch has no hover
let hover

function followHover (cvs) {
  cvs.addEventListener('pointermove', ({ offsetX: x, offsetY: y, pointerType }) => {
    hover = pointerType === 'mouse' ? { x, y } : undefined
  })
  cvs.addEventListener('pointerleave', () => { hover = undefined })
}

function drawPalette (ctx) {
  for (const copy of COPIES) {
    const { frame, clear, tabs, showsContent } = copy

    ctx.strokeStyle = lineColor()
    ctx.lineWidth = 1
    ctx.strokeRect(frame.x, frame.y, frame.width, frame.height)

    drawButton(ctx, clear)
    tabs.forEach(tab => drawButton(ctx, tab))
    chosenSet(copy).forEach(cell => drawCell(ctx, cell, showsContent))
  }
}

// the clear button or a tab
function drawButton (ctx, button) {
  ctx.fillStyle = isChosen(button) ? PANEL_BRIGHT : PANEL
  ctx.fillRect(button.x, button.y, button.width, button.height)

  ctx.fillStyle = isChosen(button) || button.clear ? BRIGHT : textColor(0.7)
  ctx.font = font(14)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(button.name, button.x + button.width / 2, button.y + button.height / 2 + 1)
}

function drawCell (ctx, cell, showsContent) {
  const { symbol, back, contents, x, y, width, height } = cell
  const content = showsContent
    ? contents?.map(names => names.join(' ')).join(' / ')
    : undefined
  const size = withoutBar(symbol).length <= 2 ? 34 : 26 // to fit a long one
  const middle = y + height / 2 + (content === undefined ? 1 : -7)

  ctx.fillStyle = back
  ctx.fillRect(x, y, width, height)

  ctx.fillStyle = textColor()
  fillLabel(ctx, symbol, x + width / 2, middle, size)
  if (content === undefined) return

  ctx.fillStyle = textColor(0.7)
  ctx.font = font(13)
  ctx.fillText(content, x + width / 2, y + height - 12)
}

// the name of the cell under the mouse, in a box below it and to the right,
// inside the canvas
const NAME_HEIGHT = 24
const NAME_PADDING = 8

function drawName (ctx) {
  if (hover === undefined || scene.isOverloaded) return

  const { x, y } = hover
  const name = COPIES.flatMap(chosenSet).find(cell => isInside(cell, x, y))?.name
  if (name === undefined) return

  ctx.font = font(14)
  const width = ctx.measureText(name).width + 2 * NAME_PADDING
  const left = Math.min(x + 12, ctx.canvas.width - width - 4)
  const top = Math.min(y + 20, ctx.canvas.height - NAME_HEIGHT - 4)

  ctx.fillStyle = '#0c0e24'
  ctx.fillRect(left, top, width, NAME_HEIGHT)
  ctx.strokeStyle = lineColor()
  ctx.lineWidth = 1
  ctx.strokeRect(left, top, width, NAME_HEIGHT)

  ctx.fillStyle = BRIGHT
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, left + width / 2, top + NAME_HEIGHT / 2 + 1)
}

export { PALETTE_FRAMES, PORTRAIT_HEIGHT, drawName, drawPalette, followHover, pressPalette }
