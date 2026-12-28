import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { isInside } from '../../common/geometry.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { axes, dragPoint, drawAxes, flatPoints } from './axes.js'
import { Button, LANDSCAPE, PORTRAIT, drawControls, grabSetting, settings } from './controls.js'
import { flatCurves, nextGeneration } from './curves.js'
import { drawCircularArrow, drawFlatLine, drawHarmonics } from './icons.js'

const { cvs, ctx } = setupCanvas('boxCanvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

let curves = flatCurves()
let points = flatPoints()

const evolve = () => { curves = nextGeneration(curves, points, settings()) }
const mutate = () => { for (const curve of curves) curve.mutate(settings()) }

// a button makes a step many times, one in this many ms
const STEP_TIME = 33

const run = { step: undefined, left: 0, wait: 0 }

// the first step is made in the next frame
function start (step, times) {
  run.step = step
  run.left = times
  run.wait = 0
}

// dt is not more than the time of a step, so one step a frame is enough
function continueRun (dt) {
  if (run.left === 0) return

  run.wait -= dt
  if (run.wait > 0) return

  run.step()
  run.left--
  run.wait += STEP_TIME
}

const buttons = [
  { text: '+1', click: () => start(evolve, 1) },
  { text: '+10', click: () => start(evolve, 10) },
  { text: '+99', click: () => start(evolve, 99) },
  { icon: drawFlatLine, click: () => { curves = flatCurves() } },
  { icon: drawHarmonics, click: () => start(mutate, 99) },
  {
    icon: drawCircularArrow,
    click: () => {
      curves = flatCurves()
      points = flatPoints()
    }
  }
].map((button, i) => new Button(i, button))

// the buttons do not work until all the steps are made
const areButtonsBlocked = () => run.left > 0

makeDraggable(cvs, (event) => {
  const drag = grabSetting(event)
  if (drag !== undefined) return drag

  const button = buttons.find(button => button.isUnder(event))
  if (button !== undefined && !areButtonsBlocked()) button.click()

  if (!isInside(axes, event.offsetX, event.offsetY)) return undefined

  return { move: (event) => dragPoint(points, event) }
})

animate((dt) => {
  continueRun(dt)

  ctx.clearRect(0, 0, cvs.width, cvs.height)

  drawAxes(ctx, curves, points, settings().harmonics)
  drawControls(ctx, buttons, areButtonsBlocked())
})
