import { setupCanvas } from '../../common/canvas.js'
import { animate } from '../../common/clock.js'
import { fitToScreen } from '../../common/layout.js'
import { makeDraggable } from '../../common/pointer.js'
import { breakRopes, takeInGluons } from './scene/breaking.js'
import {
  catchNeutrinos, freeNeutrinos, makeHiggses, pullIn, pushByZ, takeInW
} from './scene/captures.js'
import { ageHadrons, ageParticles } from './scene/decays.js'
import { SIDE } from './scene/field.js'
import { moveParticles, removeGone } from './scene/motion.js'
import { checkLoad } from './scene/overload.js'
import { comeOut } from './scene/pulling.js'
import {
  convertPhotons, freePhotons, makePositronia, react, startReactions
} from './scene/reactions.js'
import { scene } from './scene/scene.js'
import { render } from './screen/drawing.js'
import { grab } from './screen/hand.js'
import { PORTRAIT_HEIGHT, followHover } from './screen/palette.js'

// the sandbox of particles is in three folders, here they are put together:
// - nature: what the particles are and what becomes of them, by their names;
// - scene: where they are now and what goes on with them;
// - screen: draws it and takes the pointer

// see COPIES in screen/palette.js
const LANDSCAPE = [2 * SIDE, SIDE]
const PORTRAIT = [SIDE, PORTRAIT_HEIGHT]

const { cvs, ctx } = setupCanvas('scene-canvas', ...LANDSCAPE)

fitToScreen({ canvases: [cvs], landscape: LANDSCAPE, portrait: PORTRAIT })

followHover(cvs)
const letGo = makeDraggable(cvs, grab)

// a step of the scene, dt in ms
function step (dt) {
  scene.now += dt

  // an overload begins: nothing is held, and what flies free is free
  if (checkLoad()) {
    letGo()
    freePhotons()
    freeNeutrinos()
  }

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
  render(ctx, dt)
})
