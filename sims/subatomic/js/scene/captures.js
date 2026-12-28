import { compositeName } from '../nature/hadrons.js'
import { isFree, isLepton, isNeutrino, isQuark } from '../nature/particles.js'
import { areHiggsPair, changedBy, hitOf, isWeakBoson } from '../nature/weak.js'
import { randomBetween } from '../random.js'
import { DECAY_SPEED, SPLIT_SPEED, emit, launch } from './emitting.js'
import { PARTICLE_RADIUS, areNear, distanceBetween } from './field.js'
import { groupOf, nameOf } from './groups.js'
import { become } from './making.js'
import { engagedParticles, isNewborn, remove, scene } from './scene.js'

// by the weak force one is taken in by another: it moves into the one that
// takes it in, both in a circle that shrinks with them onto it, and only
// then that one changes its kind

// a capture is kept by the one taken in: by, the one that takes it in; dx
// and dy, where it was from it; becomes, the name of what the one that
// takes in becomes; angle, the way the one taken in goes; emits, the name
// of what it gives off along it, if so; time, how long it goes, ms
const startCapture = (taken, by, { becomes, angle, emits }) => {
  taken.capture = { by, dx: taken.x - by.x, dy: taken.y - by.y, becomes, angle, emits, time: 0 }
}

// the real W and Z that can react
const activeBosons = (engaged) => scene.particles.filter(particle =>
  isWeakBoson(particle.name) && !particle.virtual && !engaged.has(particle)
)

// a Z next to a Z, or a W⁺ next to a W⁻, is taken in by it, and the other
// becomes the Higgs
function makeHiggses () {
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

// a Z next to a quark or a lepton pushes it away at once and is gone; one
// that is free, a neutrino, keeps its speed and turns sharply, by 60° at
// least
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

// a W next to a quark or a lepton that can take it in is taken in. One
// particle takes in one at a time, a bound one none
function takeInW () {
  const engaged = engagedParticles()

  for (const w of activeBosons(engaged).filter(({ name }) => name !== 'Z')) {
    for (const particle of scene.particles) {
      if (engaged.has(particle) || !areNear(w, particle)) continue

      const becomes = takenBy(particle, w.name)
      if (becomes === undefined) continue

      const angle = Math.atan2(particle.y - w.y, particle.x - w.x)
      startCapture(w, particle, { becomes, angle })
      engaged.add(particle)
      break
    }
  }
}

// what the particle becomes by the W, undefined if it does not take it;
// a quark does not, this time, if its hadron would have no name with it,
// but had one before
function takenBy (particle, w) {
  const name = changedBy(w, particle.name)
  if (name === undefined) return undefined

  const group = groupOf(particle)
  const changed = group.particles.map(member => member === particle ? name : member.name)
  const losesName = nameOf(group) !== undefined && compositeName(changed) === undefined

  return losesName ? undefined : name
}

// a neutrino that hits a quark, nearer than this between their middles,
// px, stops and is taken in by it as a W, if the quark can take the W the
// neutrino gives off, W⁺, or W⁻ of an antineutrino: the quark changes its
// kind, and the charged lepton the neutrino becomes flies on its way, νₑ
// and d into e⁻ and u, ν̄ₑ and u into e⁺ and d
const HIT = PARTICLE_RADIUS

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

// one is taken in in this time, ms
const CAPTURE_TIME = 1000

// the captures go on. The one let go by the other is free again,
// a neutrino flies on as it did
function pullIn (dt) {
  for (const taken of scene.particles.filter(({ capture }) => capture !== undefined)) {
    const { capture } = taken
    const { by, dx, dy, angle } = capture

    if (!scene.particles.includes(by)) {
      if (isFree(taken.name)) launch(taken, angle)
      delete taken.capture
      continue
    }

    capture.time += dt
    const left = Math.max(1 - capture.time / CAPTURE_TIME, 0)
    taken.x = by.x + dx * left
    taken.y = by.y + dy * left

    if (left === 0) finishCapture(taken)
  }
}

// a lepton that becomes a neutrino flies off from where the W came,
// a neutrino always flies on. A neutrino taken in gives off its lepton
// along its way
function finishCapture (taken) {
  const { by, becomes, angle, emits } = taken.capture

  if (isFree(becomes) && !isFree(by.name)) launch(by, angle)
  become(by, becomes)
  if (emits !== undefined) emitAhead(emits, by, angle)

  remove(scene.particles, taken)
}

// it starts past the last of the hadron of the quark on its way
function emitAhead (name, quark, angle) {
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  const ahead = PARTICLE_RADIUS + Math.max(...groupOf(quark).particles.map(member =>
    (member.x - quark.x) * ux + (member.y - quark.y) * uy
  ))

  emit(name, { ...quark, x: quark.x + ux * ahead, y: quark.y + uy * ahead }, angle, SPLIT_SPEED)
}

export { catchNeutrinos, makeHiggses, pullIn, pushByZ, takeInW }
