import { leptonsMeet, meetingOf } from '../nature/meetings.js'
import { isFree } from '../nature/particles.js'
import { SPLIT_SPEED, giveWay } from './emitting.js'
import { NEAR, PARTICLE_RADIUS, centerOf, distanceBetween } from './field.js'
import { contentOf, groups, isCharged, isSnug } from './groups.js'
import { bind } from './making.js'
import { isFull, paceOf, reachOf } from './overload.js'
import { engagedParticles, isNewborn, remove, scene } from './scene.js'

// two that meet react: they are drawn into their middle, in a circle that
// shrinks with them, and become others there
const REACTION_TIME = 1000 // ms

// a photon reacts alone (see convertPhotons)
const PHOTON_TIME = REACTION_TIME / 2

// a reaction:
// - members: the particles in it;
// - center: their middle and its speed;
// - offsets: where each of them was from the center;
// - circle: where its middle was from the center, and its radius, up to the
//   middle of the farthest particle;
// - products: as in productsOf;
// - isFlying: of a photon, that is not stopped by it;
// - time: how long it goes, out of duration, ms
//
// the circle of a photon is around the particle it is near to as well
function startReaction (members, products, near) {
  const center = centerOf(members)
  const isFlying = near !== undefined
  const around = isFlying ? [...members, near] : members
  const middle = centerOf(around)

  const reaction = {
    members,
    offsets: members.map(({ x, y }) => ({ dx: x - center.x, dy: y - center.y })),
    center,
    circle: {
      dx: middle.x - center.x,
      dy: middle.y - center.y,
      r: Math.max(...around.map(particle => distanceBetween(middle, particle)))
    },
    products,
    isFlying,
    duration: isFlying ? PHOTON_TIME : REACTION_TIME,
    time: 0
  }

  members.forEach(particle => { particle.reaction = reaction })
  scene.reactions.push(reaction)
}

// the reactions these particles are in
function cancelReactions (particles) {
  for (const reaction of new Set(particles.map(particle => particle.reaction))) {
    if (reaction === undefined) continue

    reaction.members.forEach(member => { delete member.reaction })
    remove(scene.reactions, reaction)
  }
}

const isReady = (group, engaged) => isSnug(group) &&
  group.particles.every(particle => !engaged.has(particle) && !isNewborn(particle))

const areWithin = (a, b, reach) => a.particles.some(one =>
  b.particles.some(other => distanceBetween(one, other) < reach)
)

// what two groups become if they react now, undefined if they do not. In an
// overload the leptons annihilate into photons from farther, and when the scene
// is full nothing else reacts
function productsNow (a, b) {
  const isNear = areWithin(a, b, NEAR)
  if (!isNear && !areWithin(a, b, reachOf(NEAR, true))) return undefined

  const products = (isNear ? meetingOf : leptonsMeet)(contentOf(a), contentOf(b))
  if (products === undefined || products.some(isFree)) return products

  return isNear && !isFull() ? products : undefined
}

function startReactions () {
  const engaged = engagedParticles()
  const ready = groups().filter(group => isReady(group, engaged))
  const reacting = new Set()

  ready.forEach((a, i) => {
    for (const b of ready.slice(i + 1)) {
      if (reacting.has(a) || reacting.has(b)) continue

      const products = productsNow(a, b)
      if (products === undefined) continue

      startReaction([...a.particles, ...b.particles], products)
      reacting.add(a).add(b)
    }
  })
}

// a photon this near to a charged particle, or to one of a charged hadron, feels
// it, and as it goes out of its reach turns into an electron and a positron. It
// flies on while it does, only the pointer stops this
const PHOTON_NEAR = 4 * PARTICLE_RADIUS

function convertPhotons () {
  const engaged = engagedParticles()
  const charged = groups().filter(isCharged)
    .flatMap(group => group.particles.filter(({ name }) => name !== 'g'))
  const photons = scene.particles.filter(particle =>
    particle.name === 'γ' && !particle.soft && !engaged.has(particle)
  )

  for (const photon of photons) {
    const near = charged.find(particle => distanceBetween(photon, particle) <= PHOTON_NEAR)
    if (near !== undefined) photon.feels = near
    if (near !== undefined || photon.feels === undefined) continue

    startReaction([photon], ['e⁻', 'e⁺'], photon.feels)
    delete photon.feels
  }
}

// when an overload begins, the photons fly on out of their reactions
function freePhotons () {
  const photons = scene.particles.filter(({ name }) => name === 'γ')

  cancelReactions(photons)
  photons.forEach(photon => { delete photon.feels })
}

// the reactions go on; when one is over, its products fly apart, one alone stays
// in place
function react (dt) {
  for (const reaction of [...scene.reactions]) {
    const { members, offsets, products } = reaction

    reaction.time += paceOf(products.some(isFree)) * dt
    const left = Math.max(1 - reaction.time / reaction.duration, 0)

    if (reaction.isFlying) {
      reaction.center = centerOf(members)
    } else {
      members.forEach((particle, i) => {
        particle.x = reaction.center.x + offsets[i].dx * left
        particle.y = reaction.center.y + offsets[i].dy * left
      })
    }
    if (left > 0) continue

    remove(scene.reactions, reaction)
    const over = groups().filter(group => group.particles.some(one => members.includes(one)))
    giveWay(over, products, reaction.center, products.length > 1 ? SPLIT_SPEED : 0)
  }
}

// an electron and a positron this near, but not yet so near as to react, are
// bound into positronium, if they do not pass each other too fast
const BIND_NEAR = NEAR + PARTICLE_RADIUS / 2
const BIND_SPEED = 60 // px/s

function makePositronia () {
  const engaged = engagedParticles()
  const loose = (name) =>
    scene.particles.filter(particle => particle.name === name && !engaged.has(particle))

  for (const electron of loose('e⁻')) {
    for (const positron of loose('e⁺')) {
      if (engaged.has(electron) || engaged.has(positron)) continue
      if (distanceBetween(electron, positron) >= BIND_NEAR) continue
      if (Math.hypot(positron.vx - electron.vx, positron.vy - electron.vy) >= BIND_SPEED) continue

      bind(electron, positron)
      engaged.add(electron).add(positron)
    }
  }
}

export {
  cancelReactions, convertPhotons, freePhotons, makePositronia, react, startReactions
}
