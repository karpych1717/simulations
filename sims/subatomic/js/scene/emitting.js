import { isFree } from '../nature/particles.js'
import { weakChange } from '../nature/weak.js'
import { randomAngle } from '../random.js'
import { PARTICLE_RADIUS } from './field.js'
import { contentOf, removeGroup } from './groups.js'
import { become, makeComposite, makeElementary } from './making.js'
import { REST } from './ropes.js'
import { scene } from './scene.js'

// what flies off and how fast, px/s

// the photon and the neutrinos always fly straight on at their speed, the
// photon 30% faster than a neutrino
const NEUTRINO_SPEED = 101.25
const PHOTON_SPEED = 1.3 * NEUTRINO_SPEED

// the two of a decay fly apart: a quark and an antiquark on a rope fast
// enough to break it into jets, two other particles slower, so as not to fly
// off the scene, but an electron and a positron too fast to be bound into
// positronium (see reactions.js)
const DECAY_SPEED = 700
const SPLIT_SPEED = 100

// a photon or a neutrino flies off along the angle
function launch (particle, angle) {
  const speed = particle.name === 'γ' ? PHOTON_SPEED : NEUTRINO_SPEED

  particle.vx = speed * Math.cos(angle)
  particle.vy = speed * Math.sin(angle)
}

// a particle out of a decay flies off the point along the angle at the
// speed and keeps the speed of what it comes from; a free one flies at its own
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

// by the weak force a particle gives off a W off its edge along the angle
// and becomes another; a neutrino flies off the other way
function giveOffW (particle, angle) {
  const { into, w, channels } = weakChange(particle.name)
  const edge = {
    ...particle,
    x: particle.x + PARTICLE_RADIUS * Math.cos(angle),
    y: particle.y + PARTICLE_RADIUS * Math.sin(angle)
  }

  const boson = emit(w, edge, angle, SPLIT_SPEED)
  boson.virtual = channels

  become(particle, into)
  if (isFree(into)) launch(particle, angle + Math.PI)
}

// elementary particles by their names and hadrons by their contents fly
// apart evenly around from the middle at the speed, with its own speed;
// a hadron alone stays in the middle. All the particles made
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

// the groups give way to what they become. A photon of an electron and
// a positron that annihilate is soft: it has not the energy for a pair
function giveWay (groups, products, center, speed) {
  const isSoft = groups.flatMap(contentOf).every(name => name === 'e⁻' || name === 'e⁺')

  groups.forEach(removeGroup)

  const made = release(products, center, speed)
  made.filter(({ name }) => name === 'γ').forEach(photon => { photon.soft = isSoft })
  return made
}

export { DECAY_SPEED, SPLIT_SPEED, emit, giveOffW, giveWay, launch, release }
