import { compositeName } from '../nature/hadrons.js'
import { PARTICLES } from '../nature/particles.js'
import { centerOf, distanceBetween, radiusOf } from './field.js'
import { ropeLength } from './ropes.js'
import { scene } from './scene.js'

// a group is the particles, junctions and ropes joined together: a hadron,
// positronium, a glueball, a hadron that comes out of the palette, or
// a particle alone. It is not kept anywhere, the ropes tell the groups
function groups () {
  const { particles, junctions, ropes } = scene
  const parent = new Map()
  const root = (node) => parent.get(node) === node ? node : root(parent.get(node))

  for (const node of [...particles, ...junctions]) parent.set(node, node)
  for (const { from, to } of ropes) parent.set(root(from), root(to))

  const found = new Map()
  const at = (node) => {
    const key = root(node)
    if (!found.has(key)) found.set(key, { particles: [], junctions: [], ropes: [] })
    return found.get(key)
  }

  for (const particle of particles) at(particle).particles.push(particle)
  for (const junction of junctions) at(junction).junctions.push(junction)
  for (const rope of ropes) at(rope.from).ropes.push(rope)

  return [...found.values()]
}

// the group of the particle
const groupOf = (particle) => groups().find(group => group.particles.includes(particle))

function removeGroup (group) {
  for (const kind of ['particles', 'junctions', 'ropes']) {
    scene[kind] = scene[kind].filter(item => !group[kind].includes(item))
  }
}

// the names of its particles (see ../nature/hadrons.js)
const contentOf = (group) => group.particles.map(({ name }) => name)

// undefined for a particle alone and for a hadron with no name
const nameOf = (group) => compositeName(contentOf(group))

// a virtual W has no charge to feel
const isCharged = (group) => group.particles
  .filter(particle => !particle.virtual)
  .reduce((sum, { name }) => sum + PARTICLES[name].charge, 0) !== 0

// one on its way out of the palette
const isPulling = (group) => group.ropes.some(rope => rope.pulling)

// a group is snug when no rope is longer than at rest by this, px
const SNUG = 12

const isSnug = (group) => group.ropes.every(rope => ropeLength(rope) <= rope.rest + SNUG)

// the circle around a snug hadron, this far past its particles, px;
// undefined for the others
const CIRCLE_GAP = 6

function circleOf (group) {
  const { particles } = group
  if (particles.length < 2 || !isSnug(group) || isPulling(group)) return undefined

  const { x, y } = centerOf(particles)
  const farthest = Math.max(...particles.map(particle =>
    distanceBetween({ x, y }, particle) + radiusOf(particle)
  ))

  return { x, y, r: farthest + CIRCLE_GAP }
}

export {
  circleOf, contentOf, groupOf, groups, isCharged, isPulling, isSnug, nameOf, removeGroup
}
