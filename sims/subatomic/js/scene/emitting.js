import { isFree } from '../nature/particles.js'
import { weakChange } from '../nature/weak.js'
import { randomAngle } from '../random.js'
import { PARTICLE_RADIUS } from './field.js'
import { contentOf, removeGroups } from './groups.js'
import { become, makeComposite, makeElementary } from './making.js'
import { REST } from './ropes.js'
import { scene } from './scene.js'

// what flies off and how fast, px/s

// always the same
const NEUTRINO_SPEED = 101.25
const PHOTON_SPEED = 1.3 * NEUTRINO_SPEED

// the products of a decay fly apart: a quark and an antiquark on a rope so fast
// that it breaks into jets
const DECAY_SPEED = 700

// the others slower, so as not to fly off the scene, but an electron and
// a positron too fast to be bound into positronium (see reactions.js)
const SPLIT_SPEED = 100

// only a photon or a neutrino
function launch (particle, angle) {
  const speed = particle.name === 'γ' ? PHOTON_SPEED : NEUTRINO_SPEED

  particle.vx = speed * Math.cos(angle)
  particle.vy = speed * Math.sin(angle)
}

// a new particle flies off the point along the angle; to its speed is added the
// one of what it comes from, but a free one has always its own
function emit (name, { x, y, vx, vy }, angle, speed) {
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  const point = { x: x + ux * PARTICLE_RADIUS, y: y + uy * PARTICLE_RADIUS }
  const particle = makeElementary(name, point)

  if (isFree(name)) {
    launch(particle, angle)
  } else {
    particle.vx = vx + ux * speed
    particle.vy = vy + uy * speed
  }

  scene.particles.push(particle)
  return particle
}

// a W flies off the edge of the particle along the angle, and the particle
// becomes another; a neutrino flies off the other way
function giveOffW (particle, angle) {
  const { into, w, channels } = weakChange(particle.name)
  const edge = {
    ...particle,
    x: particle.x + PARTICLE_RADIUS * Math.cos(angle),
    y: particle.y + PARTICLE_RADIUS * Math.sin(angle)
  }

  const boson = emit(w, edge, angle, SPLIT_SPEED)
  boson.channels = channels

  become(particle, into)
  if (isFree(into)) launch(particle, angle + Math.PI)
}

// the products, as in productsOf, fly apart evenly around from the middle; to
// their speed is added its own. A hadron alone stays there. Returns all the
// particles made
function release (products, { x, y, vx, vy }, speed = SPLIT_SPEED) {
  const angle = randomAngle()
  const apart = products.length > 1 ? 1 : 0

  return products.flatMap((product, i) => {
    const along = angle + i * 2 * Math.PI / products.length
    if (typeof product === 'string') return emit(product, { x, y, vx, vy }, along, speed)

    const ux = Math.cos(along) * apart
    const uy = Math.sin(along) * apart
    const hadron = makeComposite(product, { x: x + ux * REST, y: y + uy * REST })

    for (const particle of hadron) {
      particle.vx = vx + ux * speed
      particle.vy = vy + uy * speed
    }
    return hadron
  })
}

// the groups become the products. The photons of an electron and a positron
// are soft: they have not the energy for a pair
function giveWay (groups, products, center, speed) {
  const isSoft = groups.flatMap(contentOf).every(name => name === 'e⁻' || name === 'e⁺')

  removeGroups(groups)

  const made = release(products, center, speed)
  made.filter(({ name }) => name === 'γ').forEach(photon => { photon.soft = isSoft })
  return made
}

export { DECAY_SPEED, SPLIT_SPEED, emit, giveOffW, giveWay, launch, release }
