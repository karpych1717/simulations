import { PARTICLE_RADIUS, SIZE } from './field.js'
import { scene } from './scene.js'

// when there are too many particles, the scene is overloaded, till enough of them
// are gone:
// - the pointer can only clear the scene (see ../screen/hand.js);
// - the photons and the neutrinos react with nothing (see engagedParticles) and
//   fly away faster (see motion.js);
// - what gives them off does it faster and from farther;
// - the ropes do not break (see breaking.js)

// how many particles the field holds side by side, packed the densest way:
// each row lies in the hollows of the one before it, half a particle aside
const DIAMETER = 2 * PARTICLE_RADIUS
const ROWS = 1 + Math.floor((SIZE - DIAMETER) / (DIAMETER * Math.sqrt(3) / 2))
const ROW = Math.floor(SIZE / DIAMETER)
const SHIFTED_ROW = Math.floor((SIZE - PARTICLE_RADIUS) / DIAMETER)
const CAPACITY = Math.ceil(ROWS / 2) * ROW + Math.floor(ROWS / 2) * SHIFTED_ROW

const OVERLOAD = 3 * CAPACITY // with more it begins
const RELIEF = 2 * CAPACITY // with fewer it ends
const LIMIT = 4 * CAPACITY // the most there may be

// the alarm gets bright and dark again in this time, ms (see
// ../screen/alarm.js). An overload takes two such pulses at least, to be
// noticed; only clearing the scene ends it earlier
const PULSE = 2500
const SHORTEST = 2 * PULSE

// true when an overload has just begun
function checkLoad () {
  const count = scene.particles.length

  if (scene.isOverloaded) {
    scene.isOverloaded = count >= RELIEF || scene.now - scene.overloadStart < SHORTEST
    return false
  }

  if (count <= OVERLOAD) return false

  scene.isOverloaded = true
  scene.overloadStart = scene.now
  return true
}

// then only what gives off a photon or a neutrino starts and goes on
const isFull = () => scene.particles.length >= LIMIT

// how much farther and faster in an overload they are given off
const FREE_REACH = 4
const FREE_PACE = 2

const reachOf = (near, givesFree) => givesFree && scene.isOverloaded ? FREE_REACH * near : near

// how fast the time of a process goes
function paceOf (givesFree) {
  if (givesFree) return scene.isOverloaded ? FREE_PACE : 1

  return isFull() ? 0 : 1
}

export { PULSE, checkLoad, isFull, paceOf, reachOf }
