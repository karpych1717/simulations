import { pickWeighted } from '../random.js'
import {
  GLUEBALL, POSITRONIUM, antiparticle, contentsOf, heaviestQuark, someContent, withAntiparticles
} from './hadrons.js'
import { bar, withoutBar } from './names.js'
import { isElementary, isFree } from './particles.js'
import { W_WAYS, weakChange } from './weak.js'

// how long the particles live and what they become then, by their names. The
// ways in the tables are as in withAntiparticles

const Z_WAYS = [
  [3, 'e⁻', 'e⁺'], [3, 'μ⁻', 'μ⁺'], [3, 'τ⁻', 'τ⁺'],
  ...['νₑ', 'νμ', 'ντ'].map(name => [7, name, bar(name)]),
  ...['u', 'c'].map(name => [12, name, bar(name)]),
  ...['d', 's', 'b'].map(name => [15, name, bar(name)])
]

// a way with no products: by the weak force one gives off a W and becomes
// another, in a hadron its heaviest quark does (see weakChange)
const offW = (weight) => [weight]
const givesOffW = (products) => products.length === 0

const ONLY_OFF_W = [offW(1)]

// how long the ones with c or b live, and with s
const HEAVY_LIFETIME = 5000
const STRANGE_LIFETIME = 7000

const living = (lifetime, table) => Object.fromEntries(
  Object.entries(withAntiparticles(table)).map(([name, ways]) => [name, { lifetime, ways }])
)

// the unstable ones. What lives longer in nature lives longer here, but from
// 1 to 10 s, so that every decay is seen
const DECAYS = {
  ...living(1000, { t: ONLY_OFF_W }),

  // a neutrino has the time to change its kind while it flies across the scene
  ...living(1500, {
    νₑ: [[1, 'νμ'], [1, 'ντ']],
    νμ: [[1, 'νₑ'], [1, 'ντ']],
    ντ: [[1, 'νₑ'], [1, 'νμ']]
  }),

  // by the strong force: the resonances, their rope breaks with a new pair,
  // and the glueball, into ππ more often than KK̄
  ...living(2000, {
    'Δ⁺⁺': [[1, 'π⁺', 'p']],
    'Δ⁻': [[1, 'π⁻', 'n']],
    'Σc⁺⁺': [[1, 'π⁺', 'Λc⁺']],
    'Σc⁰': [[1, 'π⁻', 'Λc⁺']],
    'Σb⁺': [[1, 'π⁺', 'Λb⁰']],
    'Σb⁻': [[1, 'π⁻', 'Λb⁰']],
    φ: [[1, 'K⁺', 'K⁻'], [1, 'K⁰', bar('K⁰')]],
    [GLUEBALL]: [
      [2, 'π⁺', 'π⁻'], [1, 'π⁰', 'π⁰'], [1, 'K⁺', 'K⁻'], [1, 'K⁰', bar('K⁰')]
    ]
  }),

  // a particle and its antiparticle in one annihilate
  ...living(3000, {
    'π⁰': [[1, 'γ', 'γ']],
    'J/ψ': [[1, 'e⁻', 'e⁺'], [1, 'μ⁻', 'μ⁺']],
    Υ: [[1, 'e⁻', 'e⁺'], [1, 'μ⁻', 'μ⁺'], [1, 'τ⁻', 'τ⁺']],
    [POSITRONIUM]: [[1, 'γ', 'γ'], [3, 'γ', 'γ', 'γ']]
  }),

  ...living(4000, {
    'W⁺': W_WAYS,
    Z: Z_WAYS,
    H: [[9, 'b', bar('b')], [1, 'γ', 'γ']]
  }),

  // the rest by the weak force. A charged pion, and more often than not
  // a charged kaon, annihilate into a virtual W; Σ⁺ becomes a nucleon and
  // a pion
  ...living(HEAVY_LIFETIME, { 'τ⁻': ONLY_OFF_W }),
  ...living(STRANGE_LIFETIME, {
    'K⁺': [[0.64, 'W⁺'], offW(0.36)],
    'Σ⁺': [[52, 'p', 'π⁰'], [48, 'n', 'π⁺']]
  }),
  ...living(8000, { 'π⁺': [[1, 'W⁺']] }),
  ...living(9000, { 'μ⁻': ONLY_OFF_W }),
  ...living(10000, { n: ONLY_OFF_W })
}

const isProton = (name) => name === 'p' || name === bar('p')

// the hadrons that are not in the table, but the proton, decay by the weak
// force too
function decayOf (name) {
  if (DECAYS[name] !== undefined) return DECAYS[name]
  if (name === undefined || isElementary(name) || isProton(name)) return undefined

  const heaviest = withoutBar(heaviestQuark(contentsOf(name)[0]))
  return { lifetime: heaviest === 's' ? STRANGE_LIFETIME : HEAVY_LIFETIME, ways: ONLY_OFF_W }
}

// undefined for the stable ones and for the ones with no name
const lifetimeOf = (name) => decayOf(name)?.lifetime

// a virtual W has only some of the ways, by their numbers
function waysOf (name, channels) {
  const { ways } = decayOf(name)

  return channels?.map(i => ways[i]) ?? ways
}

// the ways that give a photon or a neutrino: among the products, or a lepton
// becomes one when it gives off a W
const freeWaysOf = (name, channels) => waysOf(name, channels).filter(([, ...products]) =>
  givesOffW(products)
    ? isElementary(name) && isFree(weakChange(name).into)
    : products.some(isFree)
)

const givesFree = (name, channels) => freeWaysOf(name, channels).length > 0

// what one becomes when its time is over, by one of its ways: the elementary
// particles as their names, the hadrons as their contents (see contentsOf).
// In a hurry it is one of the free ways, if there are some
function productsOf (name, channels, isHurried) {
  const freeWays = isHurried ? freeWaysOf(name, channels) : []
  const [, ...products] = pickWeighted(freeWays.length > 0 ? freeWays : waysOf(name, channels))

  return products.map(product => isElementary(product) ? product : someContent(product))
}

// these turn into their antiparticles and back: the quark and the antiquark swap
// their flavors
const OSCILLATING = ['K⁰', 'B⁰', 'Bₛ⁰']
const ANTI_OSCILLATING = OSCILLATING.map(antiparticle)
const OSCILLATION_TIME = lifetimeOf('νₑ') // ms

const isOscillating = (name) => OSCILLATING.includes(name) || ANTI_OSCILLATING.includes(name)

// it is the same hadron, its clock goes on under one name
const clockName = (name) => ANTI_OSCILLATING.includes(name) ? antiparticle(name) : name

export {
  OSCILLATION_TIME, clockName, givesFree, givesOffW, isOscillating, lifetimeOf, productsOf
}
