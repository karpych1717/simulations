// the field of the scene and the distances on it, px

// the field with its margins is a square of this side in the top left
// corner of the canvas; without them it is of this size
const SIDE = 500
const MARGIN = 10
const SIZE = SIDE - 2 * MARGIN

// a gluon is seen as a small dot, but to the others and to the pointer it is
// this big (see ../screen/drawing.js)
const PARTICLE_RADIUS = 14
const GLUON_RADIUS = 12

// what has no name is a point: a junction of ropes, a cell of the palette
// a rope goes to
const radiusOf = ({ name }) =>
  name === undefined ? 0 : name === 'g' ? GLUON_RADIUS : PARTICLE_RADIUS

// a particle is seen only on the field, and lives till it is out of sight,
// a radius of it past its edge
const isInSight = ({ x, y }) => [x, y].every(along =>
  along >= MARGIN - PARTICLE_RADIUS && along <= SIDE - MARGIN + PARTICLE_RADIUS
)

const distanceBetween = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)

// what reacts is next to each other: nearer than half a particle between
// their edges, as touching ones push apart
const NEAR = 3 * PARTICLE_RADIUS

const areNear = (a, b) => distanceBetween(a, b) < NEAR

// the middle of the particles and their mean speed
const centerOf = (particles) => Object.fromEntries(['x', 'y', 'vx', 'vy'].map(key =>
  [key, particles.reduce((sum, particle) => sum + particle[key], 0) / particles.length]
))

export {
  GLUON_RADIUS, MARGIN, NEAR, PARTICLE_RADIUS, SIDE, SIZE, areNear, centerOf, distanceBetween,
  isInSight, radiusOf
}
