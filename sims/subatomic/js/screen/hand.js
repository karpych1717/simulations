import { isFree, isNeutrino, isQuark } from '../nature/particles.js'
import { randomAngle, randomOf } from '../random.js'
import { launch } from '../scene/emitting.js'
import { SIDE, distanceBetween, radiusOf } from '../scene/field.js'
import { circleOf, groups } from '../scene/groups.js'
import { makeComposite, makeElementary } from '../scene/making.js'
import { place } from '../scene/pulling.js'
import { cancelReactions } from '../scene/reactions.js'
import { clearScene, raise, scene } from '../scene/scene.js'
import { pressPalette } from './palette.js'

// what is pressed: on the palette its cell or its button, on the scene
// a particle, or a hadron as a whole by its circle off its particles. A gluon
// is seen small, so it comes to the pointer with its center, any other
// particle is held where it is taken. A drag for makeDraggable, undefined if
// there is nothing to drag
function grab ({ offsetX: x, offsetY: y }) {
  if (x >= SIDE || y >= SIDE) return grabFromPalette(x, y)

  const particle = particleUnder(x, y)
  if (particle === undefined) return grabHadron(x, y)

  takeOut(particle)
  if (particle.name === 'g') Object.assign(particle, { x, y })

  return dragOne(particle, x, y)
}

// the button clears the scene, a cell gives a new particle: a composite one
// comes whole, a quark, an antiquark or a gluon has a rope to its cell
function grabFromPalette (x, y) {
  const pressed = pressPalette(x, y)
  if (pressed === undefined) return undefined

  if (pressed.clear) {
    clearScene()
    return undefined
  }

  const { symbol, contents } = pressed
  if (contents !== undefined) return dragWhole(makeComposite(randomOf(contents), { x, y }), x, y)

  const particle = makeElementary(symbol, { x, y })
  if (isQuark(symbol) || symbol === 'g') {
    particle.anchor = {
      x: pressed.x + pressed.width / 2, y: pressed.y + pressed.height / 2
    }
  }

  scene.particles.push(particle)
  return dragOne(particle, x, y)
}

// the top one, it is drawn last; the pointer goes through a neutrino and
// a virtual W
const particleUnder = (x, y) => scene.particles.findLast(particle =>
  !isNeutrino(particle.name) && !particle.virtual &&
  distanceBetween(particle, { x, y }) <= radiusOf(particle)
)

// a particle taken by the pointer goes on top and out of all it was doing
// (see ../scene/scene.js): its reaction, its capture, what a photon felt
function takeOut (particle) {
  cancelReactions([particle])
  raise(particle)

  particle.pinned = false
  delete particle.capture
  delete particle.feels
}

// a photon or a neutrino is thrown the way the pointer went over this, px
const THROW_STEP = 10

// one particle is held by the pointer. Let go, it is put on the scene if it
// comes out of the palette on its rope; a photon or a neutrino flies away at
// once, thrown the way the pointer went over its last few pixels, or any way
// if it did not move
function dragOne (particle, x, y) {
  particle.held = true

  // from the pointer to its center
  const dx = particle.x - x
  const dy = particle.y - y

  let last = { x, y }
  let way

  return {
    move ({ offsetX, offsetY }) {
      particle.x = offsetX + dx
      particle.y = offsetY + dy

      const pointer = { x: offsetX, y: offsetY }
      if (distanceBetween(last, pointer) < THROW_STEP) return
      way = Math.atan2(pointer.y - last.y, pointer.x - last.x)
      last = pointer
    },
    drop () {
      particle.held = false

      if (particle.anchor !== undefined) place(particle)
      else if (isFree(particle.name)) launch(particle, way ?? randomAngle())
    }
  }
}

// the hadron whose circle is under the pointer, the one with the nearest
// center if there are a few, moves as a whole
function grabHadron (x, y) {
  let hadron
  let nearest = Infinity

  for (const group of groups()) {
    const circle = circleOf(group)
    if (circle === undefined) continue

    const distance = distanceBetween(circle, { x, y })
    if (distance <= circle.r && distance < nearest) {
      hadron = group
      nearest = distance
    }
  }

  return hadron === undefined ? undefined : dragWhole(hadron.particles, x, y)
}

// the particles of a hadron are held together, on top of the others, out
// of their reaction
function dragWhole (particles, x, y) {
  cancelReactions(particles)

  for (const particle of particles) {
    particle.held = true
    raise(particle)
  }

  let last = { x, y }

  return {
    move ({ offsetX, offsetY }) {
      for (const particle of particles) {
        particle.x += offsetX - last.x
        particle.y += offsetY - last.y
      }
      last = { x: offsetX, y: offsetY }
    },
    drop () {
      particles.forEach(particle => { particle.held = false })
    }
  }
}

export { grab }
