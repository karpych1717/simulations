import { isInside } from '../../common/geometry.js'
import { makeDraggable } from '../../common/pointer.js'
import { Slider, grabSlider } from '../../common/slider.js'
import { GROUPS } from './engines.js'
import { SPEED_PLACES, groupPlaces, itemAt } from './places.js'

// what is chosen by the pointer: the speed and the engine

// the angular speed, rad/s
const speedSlider = new Slider({
  ...SPEED_PLACES,
  min: 0,
  max: 6,
  step: 0.1,
  value: 1,
  label: 'ω',
  showValue: true
})

const choice = {
  engine: GROUPS[0].engines[0],
  hovered: undefined // the engine under the mouse, a touch has no hover
}

function engineUnder ({ offsetX, offsetY }) {
  for (const [group, { engines }] of GROUPS.entries()) {
    for (const { x, y, zoom } of groupPlaces(group)) {
      const engine = engines.find((_, i) =>
        isInside(itemAt(i), (offsetX - x) / zoom, (offsetY - y) / zoom))
      if (engine !== undefined) return engine
    }
  }

  return undefined
}

// onChoose is called when another engine is chosen
function followPointer (cvs, onChoose) {
  const grabSpeed = grabSlider([speedSlider])

  makeDraggable(cvs, (event) => {
    const engine = engineUnder(event)
    if (engine === undefined) return grabSpeed(event)

    if (engine !== choice.engine) onChoose()
    choice.engine = engine
    return undefined
  })

  cvs.addEventListener('pointermove', (event) => {
    choice.hovered = event.pointerType === 'mouse' ? engineUnder(event) : undefined
    cvs.style.cursor = choice.hovered === undefined ? '' : 'pointer'
  })
  cvs.addEventListener('pointerleave', () => { choice.hovered = undefined })
}

export { choice, followPointer, speedSlider }
