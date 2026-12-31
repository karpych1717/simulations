import {
  OSCILLATION_TIME, clockName, givesFree, givesOffW, isOscillating, lifetimeOf, productsOf
} from '../nature/decays.js'
import { antiparticle, heaviestQuark } from '../nature/hadrons.js'
import { isQuark } from '../nature/particles.js'
import { MESON_CHANNELS, isWeakBoson } from '../nature/weak.js'
import { randomAngle } from '../random.js'
import { DECAY_SPEED, SPLIT_SPEED, giveOffW, giveWay, release } from './emitting.js'
import { centerOf } from './field.js'
import { contentOf, groups, isPulling, nameOf } from './groups.js'
import { become } from './making.js'
import { paceOf } from './overload.js'
import { tie } from './ropes.js'
import { busyParticles, isVirtual, remove, scene } from './scene.js'

// in an overload what may give a photon or a neutrino does only that
function ageParticles (dt) {
  const busy = busyParticles()
  const aging = scene.particles.filter(particle =>
    lifetimeOf(particle.name) !== undefined && !busy.has(particle)
  )

  for (const particle of aging) {
    const { name, channels } = particle

    particle.age += (isVirtual(particle) ? 2 : 1) * paceOf(givesFree(name, channels)) * dt
    if (particle.age < lifetimeOf(name)) continue

    const products = productsOf(name, channels, scene.isOverloaded)

    if (givesOffW(products)) giveOffW(particle, randomAngle())
    else if (products.length === 1) become(particle, products[0])
    else decay(particle, products)
  }
}

// the particle gives way to two that fly apart, a quark and an antiquark on
// a rope; the ones of a virtual W are slow, so they are a meson at once
function decay (particle, products) {
  const isFast = products.every(isQuark) && !isVirtual(particle)

  remove(scene.particles, particle)
  const [one, other] = release(products, particle, isFast ? DECAY_SPEED : SPLIT_SPEED)

  if (isQuark(one.name)) {
    other.color = one.color
    scene.ropes.push(tie(one, other))
  }
}

// the key of its time in scene.clocks: when its name or its particles change,
// the hadron is a new one, and its time starts anew
const clockOf = (group) => clockName(nameOf(group)) +
  group.particles.map(({ id }) => id).sort((a, b) => a - b).join(' ')

const ageOf = (group) => scene.clocks.get(clockOf(group)) ?? 0

// a hadron does not age while a part of it is busy, nor on its way out of the
// palette
function ageHadrons (dt) {
  const busy = busyParticles()
  const living = new Set()

  for (const group of groups()) {
    const name = nameOf(group)
    const lifetime = lifetimeOf(name)
    if (lifetime === undefined || isPulling(group)) continue

    const isBusy = group.particles.some(particle => busy.has(particle))
    const clock = clockOf(group)
    const before = scene.clocks.get(clock) ?? 0
    const age = isBusy ? before : before + paceOf(givesFree(name)) * dt

    living.add(clock)
    scene.clocks.set(clock, age)

    if (age >= lifetime) decayHadron(group)
    else if (isOscillating(name) && turnsBy(age) > turnsBy(before)) oscillate(group)
  }

  // the hadrons that are no more forget their time
  for (const clock of scene.clocks.keys()) {
    if (!living.has(clock)) scene.clocks.delete(clock)
  }
}

// how many times an oscillating hadron of this age has changed
const turnsBy = (age) => Math.floor(age / OSCILLATION_TIME)

// the quark and the antiquark swap their flavors
function oscillate (group) {
  const [one, other] = group.particles.filter(({ name }) => isQuark(name))
  const { name } = one

  one.name = antiparticle(other.name)
  other.name = antiparticle(name)
}

function decayHadron (group) {
  const products = productsOf(nameOf(group), undefined, scene.isOverloaded)
  if (givesOffW(products)) {
    decayWeakly(group)
    return
  }

  const made = giveWay([group], products, centerOf(group.particles))
  made.filter(({ name }) => isWeakBoson(name)).forEach(w => { w.channels = MESON_CHANNELS })
}

// the heaviest quark gives off a virtual W outward, and the hadron flies the
// other way
function decayWeakly (group) {
  const { particles } = group
  const heaviest = heaviestQuark(contentOf(group))
  const quark = particles.find(({ name }) => name === heaviest)
  const center = centerOf(particles)
  const angle = Math.atan2(quark.y - center.y, quark.x - center.x)

  giveOffW(quark, angle)

  for (const particle of particles) {
    particle.vx -= Math.cos(angle) * SPLIT_SPEED
    particle.vy -= Math.sin(angle) * SPLIT_SPEED
  }
}

export { ageHadrons, ageOf, ageParticles }
