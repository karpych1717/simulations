import { isFree, isNeutrino, isQuark } from '../nature/particles.js'
import { randomAngle, randomOf } from '../random.js'
import { launch } from '../scene/emitting.js'
import { SIDE, distanceBetween, radiusOf } from '../scene/field.js'
import { circleOf, groups } from '../scene/groups.js'
import { makeComposite, makeElementary } from '../scene/making.js'
import { place } from '../scene/pulling.js'
import { cancelReactions } from '../scene/reactions.js'
import { clearScene, isVirtual, raise, scene } from '../scene/scene.js'
import { pressPalette } from './palette.js'

// for makeDraggable. What is pressed is on the palette, or a particle, or
// a hadron inside its circle
function grab ({ offsetX: x, offsetY: y }) {
  if (x >= SIDE || y >= SIDE) return grabFromPalette(x, y)
  if (scene.isOverloaded) return undefined

  const particle = particleUnder(x, y)
  if (particle === undefined) return grabHadron(x, y)

  takeOut(particle)
  // a gluon is seen small, it could be off the pointer
  if (particle.name === 'g') Object.assign(particle, { x, y })

  return dragOne(particle, x, y)
}

// a cell gives a new particle: a composite one comes whole, a quark, an antiquark
// or a gluon has a rope to its cell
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

// the top one; the pointer goes through a neutrino and a virtual W
const particleUnder = (x, y) => scene.particles.findLast(particle =>
  !isNeutrino(particle.name) && !isVirtual(particle) &&
  distanceBetween(particle, { x, y }) <= radiusOf(particle)
)

// a particle taken by the pointer goes on top and out of all it was doing (see
// ../scene/scene.js)
function takeOut (particle) {
  cancelReactions([particle])
  raise(particle)

  particle.pinned = false
  delete particle.capture
  delete particle.feels
}

// a photon or a neutrino is thrown the way the pointer went over its last few
// pixels, or any way if it did not move
const THROW_STEP = 10 // px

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

// if the pointer is in a few circles, the one with the nearest center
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

// the particles of a hadron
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
