import { antiparticle, lightQuark, partnersFor } from '../nature/hadrons.js'
import { SIDE, isInSight } from './field.js'
import { groups, isPulling, isSnug } from './groups.js'
import { closeRing, makeJunction, makeParticle } from './making.js'
import { link, tie } from './ropes.js'
import { scene } from './scene.js'

// a quark, an antiquark or a gluon out of the palette is put on the scene and
// waits there, while its rope pulls the others of its hadron out of the palette

// how often a gluon pulls out two gluons, into a glueball, and not a quark and
// an antiquark, into a meson
const GLUEBALL_CHANCE = 0.3

function place (particle) {
  const { anchor } = particle
  delete particle.anchor

  if (!isInSight(particle)) return

  particle.pinned = true

  if (particle.name !== 'g') pullPartners(particle, anchor)
  else if (Math.random() < GLUEBALL_CHANCE) pullGluons(particle, anchor)
  else pullEnds(particle, anchor)
}

// they come out of their cell a little apart across the way to the field, and
// so part to the sides of it: the palette is under the field on a portrait
// screen, else right of it
const APART = 4 // px

const outOf = ({ x, y }, i) => y > SIDE
  ? { x: x + APART * i, y }
  : { x, y: y + APART * i }

// they go under the ones on the scene
function pull (others, ropes) {
  scene.particles.unshift(...others)
  scene.ropes.push(...ropes.map(rope => ({ ...rope, pulling: true })))
}

function pullGluons (gluon, anchor) {
  const { others, ring } = closeRing(gluon, outOf(anchor, 0), outOf(anchor, 1))

  pull(others, ring)
}

// the gluon is a link of the rope of a meson, between a quark of its anticolor
// and an antiquark of its color
function pullEnds (gluon, anchor) {
  const { color, anticolor } = gluon
  const quark = makeParticle(lightQuark(), outOf(anchor, 0), anticolor)
  const antiquark = makeParticle(antiparticle(lightQuark()), outOf(anchor, 1), color)

  pull([quark, antiquark], [link(quark, gluon, anticolor), link(gluon, antiquark, color)])
}

function pullPartners (quark, anchor) {
  const names = partnersFor(quark.name)

  // a meson: the antiquark has the anticolor of the quark
  if (names.length === 1) {
    const partner = makeParticle(names[0], outOf(anchor, 0), quark.color)

    pull([partner], [tie(quark, partner)])
    return
  }

  // a baryon: the quarks have the three colors
  const junction = makeJunction(quark)
  const others = names.map((name, i) =>
    makeParticle(name, outOf(anchor, i), (quark.color + 1 + i) % 3)
  )

  scene.junctions.push(junction)
  pull(others, [quark, ...others].map(member => tie(member, junction)))
}

// a hadron is out of the palette when it is snug
function comeOut () {
  for (const group of groups()) {
    if (!isPulling(group) || !isSnug(group)) continue

    group.ropes.forEach(rope => { rope.pulling = false })
    group.particles.forEach(particle => { particle.pinned = false })
  }
}

export { comeOut, place }
