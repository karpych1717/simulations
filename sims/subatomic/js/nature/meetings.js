import { randomOf } from '../random.js'
import { antiparticle, antiquarksOf, compositeName, quarksOf, someContent } from './hadrons.js'
import { bar } from './names.js'
import { isLepton, isNeutrino } from './particles.js'

// what two that meet become, by their contents: a particle alone is only
// its name in it. As the products of a decay, undefined if nothing
const meetingOf = (one, other) => leptonsMeet(one, other) ?? baryonsMeet(one, other) ??
  hadronsCollide(one, other) ?? mesonsMeet(one, other)

// a charged lepton and its antilepton annihilate into two photons, or into
// a Z this often, as at a collider
const Z_CHANCE = 0.25

function leptonsMeet ([one, ...rest], [other, ...others]) {
  if (rest.length > 0 || others.length > 0) return undefined
  if (!isLepton(one) || isNeutrino(one) || antiparticle(one) !== other) return undefined

  return Math.random() < Z_CHANCE ? ['Z'] : ['γ', 'γ']
}

// a baryon and an antibaryon annihilate into three mesons, each quark with
// one of the antiquarks, in one of these orders
const PAIRINGS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]

const isBaryon = (content) => quarksOf(content).length === 3
const isAntibaryon = (content) => antiquarksOf(content).length === 3

function baryonsMeet (one, other) {
  const areAnti = (isBaryon(one) && isAntibaryon(other)) || (isAntibaryon(one) && isBaryon(other))
  if (!areAnti) return undefined

  const antiquarks = antiquarksOf([...one, ...other])
  const pairing = randomOf(PAIRINGS)

  return quarksOf([...one, ...other]).map((quark, i) => [quark, antiquarks[pairing[i]]])
}

// some hadrons that meet react too: a pion and a nucleon into the first
// resonance found, by Fermi in 1952, and its partner, or a pion of the
// other charge, or a strange pair, as strange particles were found to be
// born in 1953; a kaon and a nucleon into a strange baryon and a pion; two
// kaons into φ, as it decays back. A pair that has a few ways reacts by one
// of them; their antiparticles the same way
const COLLISIONS = [
  [['π⁺', 'p'], ['Δ⁺⁺']],
  [['π⁻', 'n'], ['Δ⁻']],
  [['π⁻', 'p'], ['n', 'π⁰']],
  [['π⁻', 'p'], ['Λ', 'K⁰']],
  [['π⁺', 'n'], ['p', 'π⁰']],
  [['K⁻', 'p'], ['Λ', 'π⁰']],
  [['K⁻', 'n'], ['Λ', 'π⁻']],
  [[bar('K⁰'), 'p'], ['Λ', 'π⁺']],
  [['K⁺', 'K⁻'], ['φ']],
  [['K⁰', bar('K⁰')], ['φ']]
].flatMap(collision => [collision, collision.map(names => names.map(antiparticle))])

function hadronsCollide (one, other) {
  const met = [compositeName(one), compositeName(other)]
  const collisions = COLLISIONS.filter(([reactants]) => reactants.every(name => met.includes(name)))
  if (collisions.length === 0) return undefined

  const [, products] = randomOf(collisions)
  return products.map(someContent)
}

// a meson and its antimeson swap their antiquarks
const isMeson = (content) =>
  quarksOf(content).length === 1 && antiquarksOf(content).length === 1

function mesonsMeet (one, other) {
  const [name, otherName] = [compositeName(one), compositeName(other)]
  if (name === undefined || !isMeson(one)) return undefined
  if (name === otherName || antiparticle(name) !== otherName) return undefined

  const [quark, otherQuark] = quarksOf([...one, ...other])
  const [antiquark, otherAntiquark] = antiquarksOf([...one, ...other])

  return [[quark, otherAntiquark], [otherQuark, antiquark]]
}

export { meetingOf }
