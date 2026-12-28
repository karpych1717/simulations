import { isFree } from '../nature/particles.js'
import { randomAngle } from '../random.js'
import { isInSight, radiusOf } from './field.js'
import { groups, removeGroup } from './groups.js'
import { ropeLength } from './ropes.js'
import { isCarried, isSolid, scene } from './scene.js'

// a rope pulls its ends to each other with the same force at any length,
// px/s², when it is longer than at rest; particles keep apart, and
// everything slows down in time, 1/s² and 1/s
const TENSION = 2000
const REPULSION = 3000
const DAMPING = 5

// the pushes on the particles add up, then each one moves by its own
function moveParticles (dt) {
  const seconds = dt / 1000
  const slowing = Math.exp(-DAMPING * seconds)

  for (const particle of scene.particles) {
    particle.ax = 0
    particle.ay = 0
  }

  placeJunctions()
  pullTogether()
  pushApart()

  for (const particle of scene.particles) {
    if (isCarried(particle)) {
      particle.vx = 0
      particle.vy = 0
      continue
    }

    if (!isFree(particle.name)) {
      particle.vx = (particle.vx + particle.ax * seconds) * slowing
      particle.vy = (particle.vy + particle.ay * seconds) * slowing
    }
    particle.x += particle.vx * seconds
    particle.y += particle.vy * seconds
  }
}

// a junction is where its ropes meet: in the middle of its quarks
function placeJunctions () {
  for (const junction of scene.junctions) {
    const ends = scene.ropes
      .filter(rope => rope.to === junction || rope.from === junction)
      .map(rope => rope.to === junction ? rope.from : rope.to)
    junction.x = ends.reduce((sum, end) => sum + end.x, 0) / ends.length
    junction.y = ends.reduce((sum, end) => sum + end.y, 0) / ends.length
  }
}

// the ropes longer than at rest pull their ends to each other
function pullTogether () {
  for (const rope of scene.ropes) {
    const { from, to, rest } = rope
    const length = ropeLength(rope)
    if (length <= rest) continue

    const ux = (to.x - from.x) / length
    const uy = (to.y - from.y) / length

    // a junction has no mass, it only follows its quarks
    if (!from.isJunction) {
      from.ax += TENSION * ux
      from.ay += TENSION * uy
    }
    if (!to.isJunction) {
      to.ax -= TENSION * ux
      to.ay -= TENSION * uy
    }
  }
}

// the solid particles that overlap push each other away
function pushApart () {
  const solid = scene.particles.filter(isSolid)

  solid.forEach((a, i) => {
    for (const b of solid.slice(i + 1)) {
      let dx = b.x - a.x
      let dy = b.y - a.y
      let distance = Math.hypot(dx, dy)
      const touch = radiusOf(a) + radiusOf(b)
      if (distance >= touch) continue

      // the ones on the same spot part in any direction
      if (distance < 0.01) {
        const angle = randomAngle()
        dx = Math.cos(angle)
        dy = Math.sin(angle)
        distance = 1
      }

      const push = REPULSION * (touch - distance) / distance
      a.ax -= push * dx
      a.ay -= push * dy
      b.ax += push * dx
      b.ay += push * dy
    }
  })
}

// a group let go out of sight is no more
function removeGone () {
  groups()
    .filter(group => !group.particles.some(particle => particle.held || isInSight(particle)))
    .forEach(removeGroup)
}

export { moveParticles, removeGone }
