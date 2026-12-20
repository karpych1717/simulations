// balls have x, y, vx, vy and r; a box has left, top, right and bottom

// elastic collision of two balls of equal mass: when they touch and come
// closer, they exchange the velocity components along the line of centers.
// A held ball works as a wall: it counts as resting and keeps its velocity,
// the other ball bounces off it
function collide (a, b, aHeld = false, bHeld = false) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)

  if (distance > a.r + b.r || distance === 0) return

  // the line of centers, from a to b
  const nx = dx / distance
  const ny = dy / distance

  const va = aHeld ? 0 : a.vx * nx + a.vy * ny
  const vb = bHeld ? 0 : b.vx * nx + b.vy * ny

  // already moving apart
  if (va <= vb) return

  if (aHeld || bHeld) {
    if (!aHeld) {
      a.vx -= 2 * va * nx
      a.vy -= 2 * va * ny
    }
    if (!bHeld) {
      b.vx -= 2 * vb * nx
      b.vy -= 2 * vb * ny
    }
    return
  }

  const exchange = va - vb

  a.vx -= exchange * nx
  a.vy -= exchange * ny

  b.vx += exchange * nx
  b.vy += exchange * ny
}

// a ball past a wall and still moving outwards turns back
function bounceOffWalls (ball, box) {
  if (ball.x - ball.r < box.left && ball.vx < 0) ball.vx = -ball.vx
  if (ball.x + ball.r > box.right && ball.vx > 0) ball.vx = -ball.vx
  if (ball.y - ball.r < box.top && ball.vy < 0) ball.vy = -ball.vy
  if (ball.y + ball.r > box.bottom && ball.vy > 0) ball.vy = -ball.vy
}

export { collide, bounceOffWalls }
