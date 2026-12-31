import { isFree } from '../nature/particles.js'
import { randomAngle } from '../random.js'
import { PARTICLE_RADIUS, isInSight, radiusOf } from './field.js'
import { groups, removeGroups } from './groups.js'
import { ropeLength } from './ropes.js'
import { isCarried, isSolid, scene } from './scene.js'

const TENSION = 2000 // of a rope at any length, px/s²
const REPULSION = 3000 // of the particles, by how deep they overlap, 1/s²
const DAMPING = 5 // 1/s

// how much faster the photons and the neutrinos fly in an overload
const OVERLOAD_HASTE = 2

// every frame is cut into steps: in a crowd the pushes are strong, and with
// long steps it would speed itself up and burst
const SUBSTEPS = 4

function moveParticles (dt) {
  for (let i = 0; i < SUBSTEPS; i++) makeStep(dt / SUBSTEPS)
}

function makeStep (dt) {
  const seconds = dt / 1000
  const slowing = Math.exp(-DAMPING * seconds)
  const freeSeconds = scene.isOverloaded ? OVERLOAD_HASTE * seconds : seconds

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

    if (isFree(particle.name)) {
      particle.x += particle.vx * freeSeconds
      particle.y += particle.vy * freeSeconds
      continue
    }

    particle.vx = (particle.vx + particle.ax * seconds) * slowing
    particle.vy = (particle.vy + particle.ay * seconds) * slowing
    particle.x += particle.vx * seconds
    particle.y += particle.vy * seconds
  }
}

// a junction is in the middle of what its three ropes go to
function placeJunctions () {
  for (const junction of scene.junctions) {
    junction.x = 0
    junction.y = 0
  }

  for (const { from, to } of scene.ropes) {
    if (from.isJunction) addPlace(from, to)
    if (to.isJunction) addPlace(to, from)
  }

  for (const junction of scene.junctions) {
    junction.x /= 3
    junction.y /= 3
  }
}

function addPlace (junction, end) {
  junction.x += end.x
  junction.y += end.y
}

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

// there may be a thousand of them, so they are sorted from left to right, and
// each one is checked only with the ones it may reach
function pushApart () {
  const solid = scene.particles.filter(isSolid).sort((a, b) => a.x - b.x)

  solid.forEach((a, i) => {
    for (let j = i + 1; j < solid.length; j++) {
      const b = solid[j]
      let dx = b.x - a.x
      let dy = b.y - a.y
      if (dx >= 2 * PARTICLE_RADIUS) break

      const touch = radiusOf(a) + radiusOf(b)
      if (Math.abs(dy) >= touch) continue

      let distance = Math.hypot(dx, dy)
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

// a group is no more when all of it is out of sight
function removeGone () {
  removeGroups(groups().filter(group =>
    !group.particles.some(particle => particle.held || isInSight(particle))
  ))
}

export { moveParticles, removeGone }
