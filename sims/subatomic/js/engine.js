import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { breakRopes, takeInGluons } from './scene/breaking.js'
import { catchNeutrinos, makeHiggses, pullIn, pushByZ, takeInW } from './scene/captures.js'
import { ageHadrons, ageParticles } from './scene/decays.js'
import { SIDE } from './scene/field.js'
import { moveParticles, removeGone } from './scene/motion.js'
import { comeOut } from './scene/pulling.js'
import { convertPhotons, makePositronia, react, startReactions } from './scene/reactions.js'
import { scene } from './scene/scene.js'
import { render } from './screen/drawing.js'
import { grab } from './screen/hand.js'
import { PORTRAIT_HEIGHT, followHover } from './screen/palette.js'

// the sandbox of particles in three folders: nature knows what they are and
// what becomes of them, by their names; the scene is where they are now and
// what goes on with them; the screen draws it and takes the pointer. Here
// they are put together

// the field with its margins is a square, and the palette as large is
// right of it on a landscape screen; on a portrait one it is under it,
// lower (see screen/palette.js)
const LANDSCAPE = [2 * SIDE, SIDE]
const PORTRAIT = [SIDE, PORTRAIT_HEIGHT]

const { cvs, ctx } = setupCanvas('scene-canvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

followHover(cvs)
makeDraggable(cvs, grab)

// a step of the scene, dt in ms
function step (dt) {
  scene.now += dt

  moveParticles(dt)

  // what meets starts to react
  makeHiggses()
  makePositronia()
  startReactions()
  convertPhotons()
  pushByZ()
  takeInW()
  catchNeutrinos()

  // what has started goes on
  pullIn(dt)
  react(dt)
  ageParticles(dt)

  // what becomes of the hadrons
  comeOut()
  takeInGluons()
  breakRopes()
  removeGone()
  ageHadrons(dt)
}

animate(dt => {
  step(dt)
  render(ctx)
})
