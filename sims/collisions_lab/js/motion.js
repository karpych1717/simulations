import { collide } from '../../common/collisions.js'

// every frame is cut into steps, so a fast ball
// does not go deep into another one or through it
const SUBSTEPS = 4

// the held ball is a wall for the others
function moveBalls (balls, held, dt) {
  for (let step = 0; step < SUBSTEPS; step++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        collide(balls[i], balls[j], balls[i] === held, balls[j] === held)
      }
    }

    for (const ball of balls) {
      if (ball !== held) ball.fly(dt / SUBSTEPS)
    }
  }
}

export { moveBalls }
