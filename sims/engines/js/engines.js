import { RED } from './colors.js'
import { drawCoilsInside } from './electric/coils_inside.js'
import { drawMagnetInside } from './electric/magnet_inside.js'
import { BLUE, LIVE } from './electric/parts.js'
import { drawThreePhase } from './electric/three_phase.js'
import { STROKES as FOUR_STROKES, drawDiesel, drawPetrol } from './piston/four_stroke.js'
import { AIR, FIRE, FUEL, MIXTURE, SMOKE } from './piston/gases.js'
import { STROKES as TWO_STROKES, drawTwoStroke } from './piston/two_stroke.js'

// an engine:
// - name;
// - draw(ctx, angle);
// - middle: the point of the drawing that is in the middle of the field;
// - colors: what they mean, in the bottom corner of the field;
// - areColorsOnTop: they are in the top corner instead;
// - strokes: the names of the ones of a piston engine, each is half a turn

const electric = {
  middle: [-6, 3.5],
  colors: [['струм', LIVE.wire], ['полюс N', RED], ['полюс S', BLUE]]
}

const PISTON_MIDDLE = [0, -52]
const BURNT = [['вогонь', FIRE], ['дим', SMOKE]]
const TAKEN = [['повітря', AIR], ['паливо', FUEL]]

const petrol = { middle: PISTON_MIDDLE, colors: [...TAKEN, ['суміш', MIXTURE], ...BURNT] }
const diesel = { middle: PISTON_MIDDLE, colors: [...TAKEN, ...BURNT] }

const GROUPS = [
  {
    name: 'електричні',
    engines: [
      { ...electric, name: 'магніт усередині', draw: drawMagnetInside },
      { ...electric, name: 'котушки всередині', draw: drawCoilsInside },
      {
        ...electric,
        name: 'трифазний струм',
        draw: drawThreePhase,
        areColorsOnTop: true
      }
    ]
  },
  {
    name: 'поршневі',
    engines: [
      { ...petrol, name: 'чотири такти', draw: drawPetrol, strokes: FOUR_STROKES },
      { ...petrol, name: 'два такти', draw: drawTwoStroke, strokes: TWO_STROKES },
      { ...diesel, name: 'дизель', draw: drawDiesel, strokes: FOUR_STROKES }
    ]
  }
]

export { GROUPS }
