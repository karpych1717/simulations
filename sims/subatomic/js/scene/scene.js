import { isFree } from '../nature/particles.js'

// all there is on the scene now. The particles, the ropes and the junctions
// joined together are a group (see groups.js)
const scene = {
  particles: [], // in the order they are drawn, the top one is the last
  ropes: [],
  junctions: [], // the points where the three ropes of a baryon meet
  reactions: [], // see reactions.js
  clocks: new Map(), // how long each hadron has lived, ms (see decays.js)
  now: 0, // the time of the scene, ms
  isOverloaded: false, // there are too many particles (see overload.js)
  overloadStart: 0 // when the last overload began, by the time of the scene
}

// a particle, what it is:
// - id;
// - name: see ../nature/particles.js;
// - color: the color charge, 0, 1 or 2, of an antiquark it is the anticolor;
// - anticolor: a gluon has both;
// - x, y, vx, vy: px and px/s;
// - ax, ay: the push on it in this step;
// - born: when, by the time of the scene;
// - age: how long ago it became what it is, ms;
// - soft: a photon with too little energy for a pair;
// - channels: only of a virtual W, the ways it may decay (see ../nature/weak.js)
//
// and what it is doing:
// - held: by the pointer;
// - anchor: the cell of the palette it is carried from on its rope;
// - pinned: it waits on the field for the rest of its hadron (see pulling.js);
// - capture: it is being taken in by another (see captures.js);
// - reaction: the one it is in (see reactions.js);
// - feels: the charged particle a photon is near to (see reactions.js)
//
// a rope:
// - from, to: its ends, particles or junctions;
// - color: the one it carries;
// - rest: its length at rest, px;
// - pulling: it pulls a hadron out of the palette;
// - bond: it binds positronium, it is not seen and breaks with no new pair

function clearScene () {
  Object.assign(scene, {
    particles: [], ropes: [], junctions: [], reactions: [], isOverloaded: false
  })
  scene.clocks.clear()
}

const remove = (list, item) => list.splice(list.indexOf(item), 1)

function raise (particle) {
  remove(scene.particles, particle)
  scene.particles.push(particle)
}

// the time of these stands still: held, in a reaction, taken in by another or
// taking it in
const busyParticles = () => new Set([
  ...scene.particles.filter(({ held, reaction }) => held || reaction !== undefined),
  ...scene.particles.filter(({ capture }) => capture !== undefined)
    .flatMap(taken => [taken, taken.capture.by])
])

// these start nothing new: the busy ones, the pinned, the ones bound into
// positronium, and in an overload the photons and the neutrinos
const engagedParticles = () => new Set([
  ...busyParticles(),
  ...scene.particles.filter(({ pinned }) => pinned),
  ...scene.ropes.filter(({ bond }) => bond).flatMap(({ from, to }) => [from, to]),
  ...scene.particles.filter(({ name }) => scene.isOverloaded && isFree(name))
])

// one that does not move on its own; a photon in its reaction does
const isCarried = ({ held, pinned, capture, reaction }) =>
  held || pinned || capture !== undefined || (reaction !== undefined && !reaction.isFlying)

// one that the others push away
const isSolid = ({ name, capture, reaction }) =>
  !isFree(name) && capture === undefined && reaction === undefined

// what is just born does not react for a while, so that the pair of a decay
// flies apart
const NEWBORN_TIME = 500 // ms

const isNewborn = ({ born }) => scene.now - born < NEWBORN_TIME

const isVirtual = ({ channels }) => channels !== undefined

export {
  busyParticles, clearScene, engagedParticles, isCarried, isNewborn, isSolid, isVirtual, raise,
  remove, scene
}
