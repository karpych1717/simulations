import { BEYOND_BORDER } from '../../common/layout.js'
import { SLIDER_WIDTH } from '../../common/slider.js'

// where all is on the canvas: a square field for the engine, the speed right of
// it, then the list of the engines in its own field; their copies for a portrait
// screen are under the engine (see layout.js)

const SCENE_SIZE = 520
const MARGIN = 12
const FIELD_SIZE = SCENE_SIZE - 2 * MARGIN
const FIELD = { x: MARGIN, y: MARGIN, width: FIELD_SIZE, height: FIELD_SIZE }

// from the fields to the speed between them
const SPEED_GAP = MARGIN + BEYOND_BORDER
const SPEED_FROM = SCENE_SIZE - MARGIN + SPEED_GAP
const LIST_FROM = SPEED_FROM + SLIDER_WIDTH + SPEED_GAP

// the number and the letter of the speed are at the ends of its slider
const SPEED_PLACES = {
  vertical: { x: SPEED_FROM, y: MARGIN + 24, length: FIELD_SIZE - 24 - 30 },
  horizontal: { x: MARGIN + 30, y: SPEED_FROM, length: FIELD_SIZE - 30 - 42 }
}

// a group in the list is its title, then its engines
const GROUP_WIDTH = 156
const TITLE_HEIGHT = 32
const ITEM_HEIGHT = 34
const GROUP_HEIGHT = TITLE_HEIGHT + 3 * ITEM_HEIGHT - 2
const LIST_PADDING = 10

// the groups are one under another in the list on the right, and side by side
// in the list at the bottom, enlarged there, as a phone shows it small
const GROUPS_GAP = 26
const ZOOM = 1.45

const RIGHT_LIST = {
  x: LIST_FROM,
  y: MARGIN,
  width: GROUP_WIDTH + 2 * LIST_PADDING,
  height: FIELD_SIZE
}
const BOTTOM_LIST = {
  x: MARGIN,
  y: LIST_FROM,
  width: FIELD_SIZE,
  height: Math.ceil(GROUP_HEIGHT * ZOOM) + 2 * LIST_PADDING
}

const groupPlaces = (i) => [
  {
    x: RIGHT_LIST.x + LIST_PADDING,
    y: RIGHT_LIST.y + LIST_PADDING + i * (GROUP_HEIGHT + GROUPS_GAP),
    zoom: 1
  },
  {
    x: BOTTOM_LIST.x + LIST_PADDING +
      i * (BOTTOM_LIST.width - 2 * LIST_PADDING - GROUP_WIDTH * ZOOM),
    y: BOTTOM_LIST.y + LIST_PADDING,
    zoom: ZOOM
  }
]

// the i-th engine in its group
const itemAt = (i) => ({
  x: 0, y: TITLE_HEIGHT + i * ITEM_HEIGHT, width: GROUP_WIDTH, height: ITEM_HEIGHT - 2
})

const LANDSCAPE = [RIGHT_LIST.x + RIGHT_LIST.width + MARGIN, SCENE_SIZE]
const PORTRAIT = [SCENE_SIZE, BOTTOM_LIST.y + BOTTOM_LIST.height + MARGIN]

export {
  BOTTOM_LIST, FIELD, GROUP_WIDTH, LANDSCAPE, PORTRAIT, RIGHT_LIST, SPEED_PLACES,
  groupPlaces, itemAt
}
