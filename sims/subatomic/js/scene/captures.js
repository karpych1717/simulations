import { compositeName } from '../nature/hadrons.js'
import { isFree, isLepton, isNeutrino, isQuark } from '../nature/particles.js'
import { areHiggsPair, changedBy, hitOf, isWeakBoson } from '../nature/weak.js'
import { randomBetween } from '../random.js'
import { DECAY_SPEED, SPLIT_SPEED, emit, launch } from './emitting.js'
import { NEAR, PARTICLE_RADIUS, areNear, distanceBetween } from './field.js'
import { groupOf, nameOf } from './groups.js'
import { become } from './making.js'
import { isFull, paceOf, reachOf } from './overload.js'
import { engagedParticles, isNewborn, isVirtual, remove, scene } from './scene.js'

// by the weak force one is taken in by another: it moves into the one that
// takes it in, both in a circle that shrinks with them onto it, and only
// then that one changes its kind

// a capture is kept by the one taken in:
// - by: the one that takes it in;
// - dx, dy: where it was from that one;
// - becomes: the name of what that one becomes;
// - angle: the way the one taken in was going;
// - emits: the name of what flies on this way in the end, if anything does;
// - time: how long it goes, ms
const startCapture = (taken, by, { becomes, angle, emits }) => {
  taken.capture = { by, dx: taken.x - by.x, dy: taken.y - by.y, becomes, angle, emits, time: 0 }
}

// a virtual W does not react
const activeBosons = (engaged) => scene.particles.filter(particle =>
  isWeakBoson(particle.name) && !isVirtual(particle) && !engaged.has(particle)
)

// a Z next to a Z, or a W⁺ next to a W⁻, is taken in by it, and the other
// becomes the Higgs
function makeHiggses () {
  if (isFull()) return

  const loose = activeBosons(engagedParticles())
  const used = new Set()

  for (const a of loose) {
    for (const b of loose) {
      if (a === b || used.has(a) || used.has(b)) continue
      if (!areHiggsPair(a.name, b.name) || !areNear(a, b)) continue

      used.add(a).add(b)
      startCapture(a, b, { becomes: 'H' })
    }
  }
}

// a Z next to a quark or a lepton pushes it away at once and is gone;
// a neutrino keeps its speed and turns, by 60° at least
function pushByZ () {
  const engaged = engagedParticles()

  for (const z of activeBosons(engaged).filter(({ name }) => name === 'Z')) {
    const particle = scene.particles.find(particle =>
      (isQuark(particle.name) || isLepton(particle.name)) &&
      !engaged.has(particle) && areNear(z, particle)
    )
    if (particle === undefined) continue

    if (isFree(particle.name)) {
      const turn = randomBetween(Math.PI / 3, 5 * Math.PI / 3)
      launch(particle, Math.atan2(particle.vy, particle.vx) + turn)
    } else {
      const angle = Math.atan2(particle.y - z.y, particle.x - z.x)
      particle.vx += DECAY_SPEED * Math.cos(angle)
      particle.vy += DECAY_SPEED * Math.sin(angle)
    }

    engaged.add(particle)
    remove(scene.particles, z)
  }
}

// a W next to a quark or a lepton that can take it in is taken in. A charged
// lepton becomes a neutrino by this: in an overload it does from farther, and
// when the scene is full only it does
function takeInW () {
  const engaged = engagedParticles()

  for (const w of activeBosons(engaged).filter(({ name }) => name !== 'Z')) {
    for (const particle of scene.particles) {
      const givesFree = isLepton(particle.name) && !isFree(particle.name)
      if (engaged.has(particle) || (isFull() && !givesFree)) continue
      if (distanceBetween(w, particle) >= reachOf(NEAR, givesFree)) continue

      const becomes = takenBy(particle, w.name)
      if (becomes === undefined) continue

      const angle = Math.atan2(particle.y - w.y, particle.x - w.x)
      startCapture(w, particle, { becomes, angle })
      engaged.add(particle)
      break
    }
  }
}

// what the particle becomes by the W, undefined if it does not take it: a quark
// does not when its hadron would lose its name by this
function takenBy (particle, w) {
  const name = changedBy(w, particle.name)
  if (name === undefined) return undefined

  const group = groupOf(particle)
  const changed = group.particles.map(member => member === particle ? name : member.name)
  const losesName = nameOf(group) !== undefined && compositeName(changed) === undefined

  return losesName ? undefined : name
}

// a neutrino that hits a quark is taken in as a W, if the quark can take the W
// it gives off: the quark changes its kind, and the charged lepton the neutrino
// becomes flies on, as νₑ and d into e⁻ and u
const HIT = PARTICLE_RADIUS // between their middles

function catchNeutrinos () {
  const engaged = engagedParticles()
  const neutrinos = scene.particles.filter(particle =>
    isNeutrino(particle.name) && !engaged.has(particle) && !isNewborn(particle)
  )

  for (const neutrino of neutrinos) {
    const { lepton, w } = hitOf(neutrino.name)

    for (const quark of scene.particles) {
      if (!isQuark(quark.name) || engaged.has(quark)) continue
      if (distanceBetween(quark, neutrino) >= HIT) continue

      const becomes = takenBy(quark, w)
      if (becomes === undefined) continue

      const angle = Math.atan2(neutrino.vy, neutrino.vx)
      startCapture(neutrino, quark, { becomes, angle, emits: lepton })
      engaged.add(quark)
      break
    }
  }
}

const CAPTURE_TIME = 1000 // ms

// a neutrino flies on as it did
function letGo (taken) {
  if (isFree(taken.name)) launch(taken, taken.capture.angle)
  delete taken.capture
}

// when an overload begins, the neutrinos fly on out of their captures
function freeNeutrinos () {
  scene.particles
    .filter(({ name, capture }) =>
      capture !== undefined && (isNeutrino(name) || isNeutrino(capture.by.name)))
    .forEach(letGo)
}

// the captures go on
function pullIn (dt) {
  for (const taken of scene.particles.filter(({ capture }) => capture !== undefined)) {
    const { capture } = taken
    const { by, dx, dy, becomes } = capture

    if (!scene.particles.includes(by)) {
      letGo(taken)
      continue
    }

    capture.time += paceOf(isFree(becomes)) * dt
    const left = Math.max(1 - capture.time / CAPTURE_TIME, 0)
    taken.x = by.x + dx * left
    taken.y = by.y + dy * left

    if (left === 0) finishCapture(taken)
  }
}

// a charged lepton that becomes a neutrino flies away from where the W came
function finishCapture (taken) {
  const { by, becomes, angle, emits } = taken.capture

  if (isFree(becomes) && !isFree(by.name)) launch(by, angle)
  become(by, becomes)
  if (emits !== undefined) emitAhead(emits, by, angle)

  remove(scene.particles, taken)
}

// it starts outside the hadron of the quark
function emitAhead (name, quark, angle) {
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  const ahead = PARTICLE_RADIUS + Math.max(...groupOf(quark).particles.map(member =>
    (member.x - quark.x) * ux + (member.y - quark.y) * uy
  ))

  emit(name, { ...quark, x: quark.x + ux * ahead, y: quark.y + uy * ahead }, angle, SPLIT_SPEED)
}

export { catchNeutrinos, freeNeutrinos, makeHiggses, pullIn, pushByZ, takeInW }
