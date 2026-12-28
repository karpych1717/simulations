import { isFree } from '../nature/particles.js'

// all there is on the scene now:
// - particles, in the order they are drawn, the top one is the last;
// - ropes that join them, and junctions, the points where the three ropes
//   of a baryon meet. The ones joined together are a group (see groups.js);
// - reactions that go on (see reactions.js);
// - clocks, the time each hadron has lived, ms (see decays.js);
// - now, the time of the scene, ms
//
// a particle: its id; its name (see ../nature/particles.js); its color
// charge, by number, for an antiquark it is the anticolor, for a gluon also
// its anticolor; where it is and how fast, px and px/s, and the push on it
// in a step, ax and ay; when it was born, by the time of the scene; and its
// age, ms, since it became what it is. And what it is doing:
// - held: by the pointer;
// - anchor: the cell of the palette it is carried from on its rope;
// - pinned: put out of the palette, it waits there for the rest of its
//   hadron (see pulling.js);
// - capture: it is being taken in by another (see captures.js);
// - reaction: the reaction it is in;
// - feels: the charged one a photon feels (see reactions.js);
// - soft: a photon with too little energy for a pair;
// - virtual: the ways a virtual W may decay, by their numbers
//
// a rope: its ends, from and to; the color it carries; its length at rest,
// px; pulling: it pulls a hadron out of the palette; bond: it binds
// positronium, it is not seen and breaks with no new pair
const scene = {
  particles: [],
  ropes: [],
  junctions: [],
  reactions: [],
  clocks: new Map(),
  now: 0
}

function clearScene () {
  Object.assign(scene, { particles: [], ropes: [], junctions: [], reactions: [] })
  scene.clocks.clear()
}

const remove = (list, item) => list.splice(list.indexOf(item), 1)

// it goes on top of the others
function raise (particle) {
  remove(scene.particles, particle)
  scene.particles.push(particle)
}

// what a particle does not do because of what it is doing

// the ones whose time stands still: held, in a reaction, taken in by
// another or taking it in
const busyParticles = () => new Set([
  ...scene.particles.filter(({ held, reaction }) => held || reaction !== undefined),
  ...scene.particles.filter(({ capture }) => capture !== undefined)
    .flatMap(taken => [taken, taken.capture.by])
])

// the ones that start nothing new: the busy ones, the ones that wait at the
// palette for the rest of their hadron, the ones bound into positronium
const engagedParticles = () => new Set([
  ...busyParticles(),
  ...scene.particles.filter(({ pinned }) => pinned),
  ...scene.ropes.filter(({ bond }) => bond).flatMap(({ from, to }) => [from, to])
])

// one that does not move on its own: held, waiting at the palette, taken in
// by another or drawn into its reaction; a photon flies on in its one
const isCarried = ({ held, pinned, capture, reaction }) =>
  held || pinned || capture !== undefined || (reaction !== undefined && !reaction.isFlying)

// one that pushes the others apart
const isSolid = ({ name, capture, reaction }) =>
  !isFree(name) && capture === undefined && reaction === undefined

// what is just born does not react for a while, ms, so that the pair of
// a decay flies apart
const NEWBORN_TIME = 500

const isNewborn = ({ born }) => scene.now - born < NEWBORN_TIME

export {
  busyParticles, clearScene, engagedParticles, isCarried, isNewborn, isSolid, raise, remove, scene
}
