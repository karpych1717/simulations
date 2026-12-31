import { isAnti } from '../nature/particles.js'
import { PARTICLE_RADIUS, distanceBetween } from './field.js'

// the length of a rope at rest, px
const REST = 2 * PARTICLE_RADIUS + 4 // the particles are a little apart
const JUNCTION_REST = 20

const link = (from, to, color) => ({
  from, to, color, rest: from.isJunction || to.isJunction ? JUNCTION_REST : REST
})

// the other is the partner in a meson or a junction. A rope goes from a quark and
// to an antiquark
const tie = (quark, other) => isAnti(quark.name)
  ? link(other, quark, quark.color)
  : link(quark, other, quark.color)

const ropeLength = ({ from, to }) => distanceBetween(from, to)

export { JUNCTION_REST, REST, link, ropeLength, tie }
