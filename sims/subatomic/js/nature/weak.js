import { pickWeighted } from '../random.js'
import { antiparticle, withAntiparticles } from './hadrons.js'
import { bar } from './names.js'
import { PARTICLES, isAnti } from './particles.js'

// how the particles become others by the weak force, by their names. The
// tables are only for the answers below them; their ways are as in
// withAntiparticles

// the ways of a W, by their numbers
const [E, MU, TAU, UD, CS] = [0, 1, 2, 3, 4]
const W_WAYS = [
  [1, 'e⁺', 'νₑ'],
  [1, 'μ⁺', 'νμ'],
  [1, 'τ⁺', 'ντ'],
  [3, 'u', bar('d')],
  [3, 'c', bar('s')]
]

// the charge is kept: the W one gives off when it becomes the other
const wBetween = (name, into) =>
  PARTICLES[name].charge > PARTICLES[into].charge ? 'W⁺' : 'W⁻'

// what one becomes when it gives off a W, and the ways this W may go. But
// for the one of the t-quark it is virtual: it takes part in no weak
// interaction, ages twice as fast and decays only as far as the energy lets
// it: from b into all, from c, s and τ into eν, μν and a light meson, from
// d of the neutron and the muon into eν
const WEAK_CHANGES = {
  t: { into: 'b' },
  b: { into: 'c', channels: [E, MU, TAU, UD, CS] },
  c: { into: 's', channels: [E, MU, UD] },
  s: { into: 'u', channels: [E, MU, UD] },
  d: { into: 'u', channels: [E] },
  'τ⁻': { into: 'ντ', channels: [E, MU, UD] },
  'μ⁻': { into: 'νμ', channels: [E] }
}

// a virtual W a pion or a kaon annihilates into goes into μν
const MESON_CHANNELS = [MU]

function weakChange (name) {
  const { into, channels } = WEAK_CHANGES[isAnti(name) ? antiparticle(name) : name]
  const changed = isAnti(name) ? antiparticle(into) : into

  return { into: changed, w: wBetween(name, changed), channels }
}

// what one becomes when it takes in a W. A quark mostly the pair of its
// generation, another as rarely as the CKM matrix says; never t, it is too
// heavy for that, so b takes no W⁺. A lepton the pair of its generation
const TAKING_W = withAntiparticles({
  u: [[0.95, 'd'], [0.05, 's'], [0.00001, 'b']],
  c: [[0.05, 'd'], [0.95, 's'], [0.0017, 'b']],
  d: [[0.95, 'u'], [0.05, 'c']],
  s: [[0.05, 'u'], [0.95, 'c']],
  'e⁻': [[1, 'νₑ']],
  'μ⁻': [[1, 'νμ']],
  'τ⁻': [[1, 'ντ']],
  νₑ: [[1, 'e⁻']],
  νμ: [[1, 'μ⁻']],
  ντ: [[1, 'τ⁻']]
})

// undefined if it does not take this W
function changedBy (w, name) {
  const ways = TAKING_W[name]
  if (ways === undefined || wBetween(ways[0][1], name) !== w) return undefined

  return pickWeighted(ways)[1]
}

// the lepton a neutrino becomes when it hits a quark, and the W it gives
// off to it
function hitOf (neutrino) {
  const [[, lepton]] = TAKING_W[neutrino]

  return { lepton, w: wBetween(neutrino, lepton) }
}

// the ones that take part in the weak interaction: a quark or a lepton
// takes in one of these bosons, a Z and a Z, or a W⁺ and a W⁻, become
// a Higgs
const isWeakBoson = (name) => ['W⁺', 'W⁻', 'Z'].includes(name)

const areHiggsPair = (one, other) => isWeakBoson(one) && antiparticle(one) === other

export {
  MESON_CHANNELS, W_WAYS, areHiggsPair, changedBy, hitOf, isWeakBoson, weakChange
}
