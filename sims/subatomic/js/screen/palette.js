import { BRIGHT, lineColor, textColor } from '../../../common/colors.js'
import { font } from '../../../common/font.js'
import { isInside } from '../../../common/geometry.js'
import { withoutBar } from '../nature/names.js'
import { MARGIN, SIDE, SIZE } from '../scene/field.js'
import { BARYON_SET, ELEMENTARY_SET, HEAVY_SET, MESON_SET, OTHER_SET } from './catalog.js'
import { fillLabel } from './label.js'

// the palette as wide as the field: in its frame two rows of tabs, the
// kind of particles over the particles or their antiparticles, that choose
// the set, over the grid of 5 x 4 cells of it, wider than high to fill the
// frame; and apart, below the frame, the clear button. It is right of the
// field on a landscape screen, the button as high as to end where the field
// does, and under it on a portrait one (see COPIES)
const PADDING = 14
const GAP = 8
const CELL_WIDTH = 84
const TAB_HEIGHT = 28
const CLEAR_HEIGHT = 28
const CLEAR_GAP = 10

// a cell with the quarks of a hadron under its symbol, and a low one with
// the symbol only: the highest symbol goes 21 px over the middle of its
// cell, d̄ by its bar, and the lowest 20 px under it, νμ by its index, so
// 2 or 3 px are left over and under them
const CELL_HEIGHT = 76
const LOW_CELL_HEIGHT = 47

// the tabs: the kinds in the top row, the particles or their
// antiparticles in the one under it. The sets by the same numbers
const KINDS = ['елементарні', 'мезони', 'баріони', 'важкі баріони', 'інші']
const SIDES = ['частинки', 'античастинки']
const PALETTES = [ELEMENTARY_SET, MESON_SET, BARYON_SET, HEAVY_SET, OTHER_SET]

// how wide they are to each other: the kinds as long as their names, in
// letters, all of the same width, and a space around; the sides are halves
const KIND_SHARES = KINDS.map(name => name.length + 3)
const SIDE_SHARES = [1, 1]

// a row of tabs as wide as the palette, each one sets the key of the
// chosen set to its number
function tabRow (names, shares, key, x, y) {
  const sum = (list) => list.reduce((total, share) => total + share, 0)
  const unit = (SIZE - 2 * PADDING - (names.length - 1) * GAP) / sum(shares)

  return names.map((name, i) => ({
    tab: { key, value: i },
    name,
    x: x + sum(shares.slice(0, i)) * unit + i * GAP,
    y,
    width: shares[i] * unit,
    height: TAB_HEIGHT
  }))
}

// a copy of the palette by its top left corner, the height of its cells
// and where its clear button ends, if not at its own height: its frame,
// the clear button, the tabs, the cells of each set
function copyAt (x, y, cellHeight, showsContent, clearBottom) {
  const left = x + PADDING
  const tabsTop = y + PADDING
  const gridTop = tabsTop + 2 * TAB_HEIGHT + GAP + 12
  const frame = { x, y, width: SIZE, height: gridTop + 4 * cellHeight + 3 * GAP + PADDING - y }
  const clearTop = y + frame.height + CLEAR_GAP
  const bottom = clearBottom ?? clearTop + CLEAR_HEIGHT
  const clear = {
    clear: true, name: 'Очистити поле', x, y: clearTop, width: SIZE, height: bottom - clearTop
  }

  const tabs = [
    ...tabRow(KINDS, KIND_SHARES, 'kind', left, tabsTop),
    ...tabRow(SIDES, SIDE_SHARES, 'side', left, tabsTop + TAB_HEIGHT + GAP)
  ]

  const sets = PALETTES.map(sides => sides.map(cells => cells.map(cell => ({
    ...cell,
    x: left + cell.column * (CELL_WIDTH + GAP),
    y: gridTop + cell.row * (cellHeight + GAP),
    width: CELL_WIDTH,
    height: cellHeight
  }))))

  return { frame, clear, tabs, sets, showsContent, bottom }
}

// the palette right of the field, and its copy under it with low cells,
// no quarks on them: the canvas shows the one that suits the screen,
// landscape or portrait, and the other is out of it (see
// ../../../common/layout.js); the portrait canvas ends under its copy
const COPIES = [
  copyAt(SIDE + MARGIN, MARGIN, CELL_HEIGHT, true, SIDE - MARGIN),
  copyAt(MARGIN, SIDE + MARGIN, LOW_CELL_HEIGHT, false)
]

const PORTRAIT_HEIGHT = COPIES[1].bottom + MARGIN

// the chosen kind and side
const chosen = { kind: 0, side: 0 }

const isChosen = ({ tab }) => tab !== undefined && chosen[tab.key] === tab.value

const chosenSet = ({ sets }) => sets[chosen.kind][chosen.side]

// a button, a tab or a cell of the chosen set, as it is in its copy
const buttonUnder = (x, y) => COPIES
  .flatMap(copy => [copy.clear, ...copy.tabs, ...chosenSet(copy)])
  .find(button => isInside(button, x, y))

// a tab chooses its own; what else is pressed, the clear button or a cell,
// is for the scene, undefined if nothing
function pressPalette (x, y) {
  const button = buttonUnder(x, y)
  if (button?.tab === undefined) return button

  chosen[button.tab.key] = button.tab.value
  return undefined
}

// the mouse over the canvas: over a cell its name shows at once; a touch
// has no hover
let hover

function followHover (cvs) {
  cvs.addEventListener('pointermove', ({ offsetX: x, offsetY: y, pointerType }) => {
    hover = pointerType === 'mouse' ? { x, y } : undefined
  })
  cvs.addEventListener('pointerleave', () => { hover = undefined })
}

// both copies: the tabs and the cells in one frame; they and the button
// have no frames of their own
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

// a button or a tab is its name, the chosen tabs are brighter, and the
// name of the button as bright
function drawButton (ctx, button) {
  ctx.fillStyle = isChosen(button) ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.08)'
  ctx.fillRect(button.x, button.y, button.width, button.height)

  ctx.fillStyle = isChosen(button) || button.clear ? BRIGHT : textColor(0.7)
  ctx.font = font(14)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(button.name, button.x + button.width / 2, button.y + button.height / 2 + 1)
}

// a cell is its symbol, a long one is smaller to fit it, and for a hadron
// its quarks under it, if its copy shows them; it has no frame of its own
function drawCell (ctx, cell, showsContent) {
  const { symbol, back, contents, x, y, width, height } = cell
  const content = showsContent
    ? contents?.map(names => names.join(' ')).join(' / ')
    : undefined
  const size = withoutBar(symbol).length <= 2 ? 34 : 26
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
  if (hover === undefined) return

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

export { PORTRAIT_HEIGHT, drawName, drawPalette, followHover, pressPalette }
