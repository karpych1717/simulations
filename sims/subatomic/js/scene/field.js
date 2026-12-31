// the field of the scene and the distances on it, px

// the field is a square in the top left corner of the canvas
const SIDE = 500 // with its margins
const MARGIN = 10
const SIZE = SIDE - 2 * MARGIN

// a gluon is seen as a small dot (see ../screen/drawing.js), but to the others
// and to the pointer it is this big
const PARTICLE_RADIUS = 14
const GLUON_RADIUS = 12

// the other end of a rope may be a point with no name: a junction or a cell of
// the palette
const radiusOf = ({ name }) =>
  name === undefined ? 0 : name === 'g' ? GLUON_RADIUS : PARTICLE_RADIUS

// also when only a part of it is over the field
const isInSight = ({ x, y }) => [x, y].every(along =>
  along >= MARGIN - PARTICLE_RADIUS && along <= SIDE - MARGIN + PARTICLE_RADIUS
)

const distanceBetween = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)

// what is this near reacts: half a particle between their edges, as they push
// apart and may not touch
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
