import { fadeCat } from './cat.js'

// when all is loaded, calls step(dt) every animation frame, dt in ms since
// the previous one; capped, so a pause (a hidden tab) does not become one
// huge step
async function animate (step, maxDt = 33) {
  await fadeCat()

  let prev = null

  function frame (now) {
    const dt = prev === null ? 0 : Math.min(now - prev, maxDt)
    prev = now

    step(dt)

    window.requestAnimationFrame(frame)
  }

  window.requestAnimationFrame(frame)
}

export { animate }
