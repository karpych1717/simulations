import { bounceOffWalls, collide } from '../../common/collisions.js'
import { field } from './field.js'

// Coulomb forces, counted once for every pair. A ball outside
// the field neither feels the force nor makes it
function countForces (balls) {
  for (const ball of balls) {
    ball.fx = 0
    ball.fy = 0
  }

  for (let i = 0; i < balls.length; i++) {
    const a = balls[i]
    if (!a.inField()) continue

    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j]
      if (!b.inField()) continue
      if (!a.mobile && !b.mobile) continue

      const dx = a.x - b.x
      const dy = a.y - b.y
      const distance = Math.hypot(dx, dy)

      // balls that overlap do not act on each other, the collision
      // pushes them apart: the force stays finite
      if (distance < a.r + b.r) continue

      const k = a.charge * b.charge / distance ** 3

      a.fx += k * dx
      a.fy += k * dy

      b.fx -= k * dx
      b.fy -= k * dy
    }
  }
}

function kick (ball, dt) {
  ball.vx += dt * ball.fx
  ball.vy += dt * ball.fy
}

function drift (ball, dt) {
  ball.x += dt * ball.vx
  ball.y += dt * ball.vy
}

// velocity Verlet: half a step of velocity, a step of position,
// the forces at the new positions, the other half step of velocity;
// the forces must be counted for the current positions before the call.
// Fixed balls and the one held by the pointer are walls for the others
function simulate (balls, held, dt) {
  const isWall = (ball) => !ball.mobile || ball === held
  const moving = balls.filter(ball => !isWall(ball))

  for (const ball of moving) {
    kick(ball, dt / 2)
    drift(ball, dt)
  }

  countForces(balls)

  for (const ball of moving) {
    kick(ball, dt / 2)
    bounceOffWalls(ball, field)
  }

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      collide(balls[i], balls[j], isWall(balls[i]), isWall(balls[j]))
    }
  }
}

export { countForces, simulate }
