import {
  OSCILLATION_TIME, clockName, isOscillating, lifetimeOf, productsOf
} from '../nature/decays.js'
import { antiparticle, heaviestQuark } from '../nature/hadrons.js'
import { isQuark } from '../nature/particles.js'
import { MESON_CHANNELS, isWeakBoson } from '../nature/weak.js'
import { randomAngle } from '../random.js'
import { DECAY_SPEED, SPLIT_SPEED, giveOffW, giveWay, release } from './emitting.js'
import { centerOf } from './field.js'
import { contentOf, groups, isPulling, nameOf } from './groups.js'
import { become } from './making.js'
import { tie } from './ropes.js'
import { busyParticles, remove, scene } from './scene.js'

// the elementary ones that are not busy age, a virtual W twice as fast, and
// when the time of one is over, it gives off a W, changes its kind or
// decays
function ageParticles (dt) {
  const busy = busyParticles()
  const aging = scene.particles.filter(particle =>
    lifetimeOf(particle.name) !== undefined && !busy.has(particle)
  )

  for (const particle of aging) {
    particle.age += particle.virtual ? 2 * dt : dt
    if (particle.age < lifetimeOf(particle.name)) continue

    const products = productsOf(particle.name, particle.virtual)

    if (products.length === 0) giveOffW(particle, randomAngle())
    else if (products.length === 1) become(particle, products[0])
    else decay(particle, products)
  }
}

// the particle gives way to two that fly apart along a random line, a quark
// and an antiquark on a rope; the ones of a virtual W are as slow as the
// others, so they are a meson at once
function decay (particle, products) {
  const isFast = products.every(isQuark) && !particle.virtual

  remove(scene.particles, particle)
  const [one, other] = release(products, particle, isFast ? DECAY_SPEED : SPLIT_SPEED)

  if (isQuark(one.name)) {
    other.color = one.color
    scene.ropes.push(tie(one, other))
  }
}

// the time a hadron has lived, ms, goes by its name and its particles: one
// that changes is a new one, and starts its time anew
const clockOf = (group) => clockName(nameOf(group)) +
  group.particles.map(({ id }) => id).sort((a, b) => a - b).join(' ')

const ageOf = (group) => scene.clocks.get(clockOf(group)) ?? 0

// a hadron ages when none of it is busy, but not on its way out of the
// palette, and decays when its time is over; an oscillating one changes in
// its time
function ageHadrons (dt) {
  const busy = busyParticles()
  const living = new Set()

  for (const group of groups()) {
    const lifetime = lifetimeOf(nameOf(group))
    if (lifetime === undefined || isPulling(group)) continue

    const isBusy = group.particles.some(particle => busy.has(particle))
    const before = ageOf(group)
    const age = isBusy ? before : before + dt

    living.add(clockOf(group))
    scene.clocks.set(clockOf(group), age)

    if (age >= lifetime) decayHadron(group)
    else if (isOscillating(nameOf(group)) && turnsBy(age) > turnsBy(before)) oscillate(group)
  }

  // the hadrons that are no more forget their time
  for (const clock of scene.clocks.keys()) {
    if (!living.has(clock)) scene.clocks.delete(clock)
  }
}

// how many times an oscillating hadron of this age has changed
const turnsBy = (age) => Math.floor(age / OSCILLATION_TIME)

// the quark and the antiquark of a meson swap their flavors
function oscillate (group) {
  const [one, other] = group.particles.filter(({ name }) => isQuark(name))
  const { name } = one

  one.name = antiparticle(other.name)
  other.name = antiparticle(name)
}

// a hadron gives way to what it becomes, or its heaviest quark gives off
// a W
function decayHadron (group) {
  const products = productsOf(nameOf(group))
  if (products.length === 0) {
    decayWeakly(group)
    return
  }

  const made = giveWay([group], products, centerOf(group.particles))
  made.filter(({ name }) => isWeakBoson(name)).forEach(w => { w.virtual = MESON_CHANNELS })
}

// the virtual W flies off the quark outward, the hadron the other way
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
