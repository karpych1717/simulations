import { antiparticle, lightQuark } from '../nature/hadrons.js'
import { isQuark } from '../nature/particles.js'
import { PARTICLE_RADIUS } from './field.js'
import { groups, isPulling, isSnug } from './groups.js'
import { makeParticle } from './making.js'
import { link, ropeLength } from './ropes.js'
import { busyParticles, remove, scene } from './scene.js'

// a rope breaks when it is longer than this, px, but not while it pulls
// a hadron out of the palette
const BREAK_LENGTH = 120

// a group breaks where it is stretched, one rope at a time. The bond of
// positronium only lets its two go
function breakRopes () {
  for (const group of groups()) {
    if (isPulling(group)) continue

    const stretched = group.ropes.find(rope => ropeLength(rope) > BREAK_LENGTH)
    if (stretched === undefined) continue

    if (stretched.bond) remove(scene.ropes, stretched)
    else breakRope(stretched)
  }
}

// the rope breaks into two: a new antiquark of its anticolor ends the part
// from its start, a new quark of its color starts the part to its end
function breakRope (rope) {
  const { from, to, color } = rope
  const length = ropeLength(rope)
  const ux = (to.x - from.x) / length
  const uy = (to.y - from.y) / length
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }

  const name = lightQuark()
  const antiquark = makeParticle(antiparticle(name), {
    x: middle.x - ux * PARTICLE_RADIUS, y: middle.y - uy * PARTICLE_RADIUS
  }, color)
  const quark = makeParticle(name, {
    x: middle.x + ux * PARTICLE_RADIUS, y: middle.y + uy * PARTICLE_RADIUS
  }, color)

  scene.particles.unshift(antiquark, quark)
  scene.ropes.splice(scene.ropes.indexOf(rope), 1,
    link(from, antiquark, color), link(quark, to, color)
  )
}

// a gluon on the rope of a meson, the one of the palette or one left of
// a torn glueball, is taken in when the meson is snug, but not while it is
// held. One at a time, so that the rope gets no longer than two and does not
// break
function takeInGluons () {
  const busy = busyParticles()

  for (const group of groups()) {
    const { particles } = group
    if (!particles.some(({ name }) => isQuark(name)) || isPulling(group) || !isSnug(group)) continue

    const gluon = particles.find(particle => particle.name === 'g' && !busy.has(particle))
    if (gluon !== undefined) takeIn(gluon)
  }
}

// what is before the gluon on the rope takes its color, and the rope goes on
// from it
function takeIn (gluon) {
  const into = scene.ropes.find(rope => rope.to === gluon)
  const out = scene.ropes.find(rope => rope.from === gluon)

  into.from.color = gluon.color
  out.from = into.from
  remove(scene.ropes, into)
  remove(scene.particles, gluon)
}

export { breakRopes, takeInGluons }
