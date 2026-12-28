import { meetingOf } from '../nature/meetings.js'
import { SPLIT_SPEED, giveWay } from './emitting.js'
import { NEAR, PARTICLE_RADIUS, areNear, centerOf, distanceBetween } from './field.js'
import { contentOf, groups, isCharged, isSnug } from './groups.js'
import { bind } from './making.js'
import { engagedParticles, isNewborn, remove, scene } from './scene.js'

// two that meet react: they are drawn into their middle in a circle that
// shrinks with them in this time, ms, and gives way to what they become
const REACTION_TIME = 1000

// a photon reacts alone, in half this time, ms (see convertPhotons)
const PHOTON_TIME = REACTION_TIME / 2

// a reaction: its members, the particles that react, and where each was
// from their middle, offsets; the center, their middle and its speed; the
// circle around, by where it was from the center, so that it goes along with
// it, and its radius, up to the farthest of the middles of the particles;
// the products; isFlying, for a photon, that flies on; how long it goes,
// time out of duration, ms. The circle of a photon goes around the one it is
// near to as well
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

// the reactions these are in stop, the others of them are let go
function cancelReactions (particles) {
  for (const reaction of new Set(particles.map(particle => particle.reaction))) {
    if (reaction === undefined) continue

    reaction.members.forEach(member => { delete member.reaction })
    remove(scene.reactions, reaction)
  }
}

// a group that may react: snug, none of it engaged or just born
const isReady = (group, engaged) => isSnug(group) &&
  group.particles.every(particle => !engaged.has(particle) && !isNewborn(particle))

const areNext = (a, b) => a.particles.some(one => b.particles.some(other => areNear(one, other)))

// the groups that meet and can react start to
function startReactions () {
  const engaged = engagedParticles()
  const ready = groups().filter(group => isReady(group, engaged))
  const reacting = new Set()

  ready.forEach((a, i) => {
    for (const b of ready.slice(i + 1)) {
      if (reacting.has(a) || reacting.has(b) || !areNext(a, b)) continue

      const products = meetingOf(contentOf(a), contentOf(b))
      if (products === undefined) continue

      startReaction([...a.particles, ...b.particles], products)
      reacting.add(a).add(b)
    }
  })
}

// a photon this near to a charged particle, or to one of a charged hadron,
// a particle's size between their edges, feels it, and as it goes out of its
// reach turns into an electron and a positron: in a circle around both that
// shrinks onto the photon as it flies on, and only taking the photon stops it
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

// a reaction goes on: its particles move into its middle, or its middle
// follows the photon, and when it is over, they give way to what they
// become, that flies apart; one alone stays in place
function react (dt) {
  for (const reaction of [...scene.reactions]) {
    const { members, offsets, products } = reaction

    reaction.time += dt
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

// an electron and a positron nearer than this, half a radius farther than
// the others react, that do not fly apart faster than this, px/s, are bound
// into positronium
const BIND_NEAR = NEAR + PARTICLE_RADIUS / 2
const BIND_SPEED = 60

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

export { cancelReactions, convertPhotons, makePositronia, react, startReactions }
