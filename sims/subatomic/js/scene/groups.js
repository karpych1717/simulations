import { compositeName } from '../nature/hadrons.js'
import { PARTICLES } from '../nature/particles.js'
import { centerOf, distanceBetween, radiusOf } from './field.js'
import { ropeLength } from './ropes.js'
import { isVirtual, scene } from './scene.js'

// a group is the particles, junctions and ropes joined together, or a particle
// alone. The groups are not kept anywhere, they are found by the ropes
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

const groupOf = (particle) => groups().find(group => group.particles.includes(particle))

function removeGroups (gone) {
  for (const kind of ['particles', 'junctions', 'ropes']) {
    const items = new Set(gone.flatMap(group => group[kind]))
    scene[kind] = scene[kind].filter(item => !items.has(item))
  }
}

// see ../nature/hadrons.js
const contentOf = (group) => group.particles.map(({ name }) => name)

// undefined for a particle alone and for a hadron with no name
const nameOf = (group) => compositeName(contentOf(group))

// a virtual W has no charge to feel
const isCharged = (group) => group.particles
  .filter(particle => !isVirtual(particle))
  .reduce((sum, { name }) => sum + PARTICLES[name].charge, 0) !== 0

// one on its way out of the palette
const isPulling = (group) => group.ropes.some(rope => rope.pulling)

// no rope of it is much longer than at rest
const SNUG = 12 // px

const isSnug = (group) => group.ropes.every(rope => ropeLength(rope) <= rope.rest + SNUG)

// the circle around a snug hadron, undefined for the others
const CIRCLE_GAP = 6 // from its particles, px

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
  circleOf, contentOf, groupOf, groups, isCharged, isPulling, isSnug, nameOf, removeGroups
}
