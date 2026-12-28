import { isAnti } from '../nature/particles.js'
import { PARTICLE_RADIUS, distanceBetween } from './field.js'

// the length of a rope at rest, px: between two particles, a little apart,
// and to a junction
const REST = 2 * PARTICLE_RADIUS + 4
const JUNCTION_REST = 20

// a rope of the color from one end to the other
const link = (from, to, color) => ({
  from, to, color, rest: from.isJunction || to.isJunction ? JUNCTION_REST : REST
})

// a rope between a quark or an antiquark and what is on its other end, its
// partner in a meson or a junction: it goes from a quark, to an antiquark
const tie = (quark, other) => isAnti(quark.name)
  ? link(other, quark, quark.color)
  : link(quark, other, quark.color)

const ropeLength = ({ from, to }) => distanceBetween(from, to)

export { JUNCTION_REST, REST, link, ropeLength, tie }
