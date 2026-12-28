import { randomOf } from '../random.js'
import { bar, withoutBar } from './names.js'
import { PARTICLES, isAnti, isElementary, isLepton, isQuark } from './particles.js'

// the quark flavors from the lightest
const FLAVORS = ['u', 'd', 's', 'c', 'b', 't']

const weightOf = (quark) => FLAVORS.indexOf(withoutBar(quark))

// a meson is a quark and an antiquark: the key is the quark, then the antiquark
const MESONS = {
  uu: 'π⁰',
  ud: 'π⁺',
  us: 'K⁺',
  uc: 'D̄⁰',
  ub: 'B⁺',
  du: 'π⁻',
  dd: 'π⁰',
  ds: 'K⁰',
  dc: 'D⁻',
  db: 'B⁰',
  su: 'K⁻',
  sd: 'K̄⁰',
  ss: 'φ',
  sc: 'Dₛ⁻',
  sb: 'Bₛ⁰',
  cu: 'D⁰',
  cd: 'D⁺',
  cs: 'Dₛ⁺',
  cc: 'J/ψ',
  cb: 'Bc⁺',
  bu: 'B⁻',
  bd: 'B̄⁰',
  bs: 'B̄ₛ⁰',
  bc: 'Bc⁻',
  bb: 'Υ'
}

// a baryon is three quarks, the key is them from the lightest: every one
// with two light quarks (u, d, s) at least, the rope never gives more
// heavy ones, and the doubly charmed ones a W or a neutrino may make;
// Ξcc⁺⁺ was found in 2017
const BARYONS = {
  uuu: 'Δ⁺⁺',
  uud: 'p',
  udd: 'n',
  ddd: 'Δ⁻',
  uus: 'Σ⁺',
  uds: 'Λ',
  dds: 'Σ⁻',
  uss: 'Ξ⁰',
  dss: 'Ξ⁻',
  sss: 'Ω⁻',
  uuc: 'Σc⁺⁺',
  udc: 'Λc⁺',
  ddc: 'Σc⁰',
  usc: 'Ξc⁺',
  dsc: 'Ξc⁰',
  ssc: 'Ωc⁰',
  ucc: 'Ξcc⁺⁺',
  dcc: 'Ξcc⁺',
  scc: 'Ωcc⁺',
  uub: 'Σb⁺',
  udb: 'Λb⁰',
  ddb: 'Σb⁻',
  usb: 'Ξb⁰',
  dsb: 'Ξb⁻',
  ssb: 'Ωb⁻'
}

// the ones put together of no quarks: positronium, an electron and
// a positron, and a glueball, a ring of three gluons
const POSITRONIUM = 'Ps'
const GLUEBALL = 'gg'

// an antibaryon is named as its baryon with a bar and the other charge
const antibaryon = (name) =>
  bar(name).replace(/[⁺⁻]/g, (sign) => sign === '⁺' ? '⁻' : '⁺')

// the content of a composite particle is the names of its particles; by
// its name all the ways it is made: π⁰ is uū or dd̄, as in nature it is
// a mix of both, the others have one. A meson is the quark first
const CONTENTS = {
  [POSITRONIUM]: [['e⁻', 'e⁺']],
  [GLUEBALL]: [['g', 'g', 'g']]
}

for (const [[quark, antiquark], name] of Object.entries(MESONS)) {
  CONTENTS[name] = [...CONTENTS[name] ?? [], [quark, bar(antiquark)]]
}
for (const [quarks, name] of Object.entries(BARYONS)) {
  CONTENTS[name] = [[...quarks]]
  CONTENTS[antibaryon(name)] = [[...quarks].map(bar)]
}

const contentsOf = (name) => CONTENTS[name]

// one of them, each as often
const someContent = (name) => randomOf(CONTENTS[name])

const quarksOf = (content) => content.filter(name => isQuark(name) && !isAnti(name))
const antiquarksOf = (content) => content.filter(name => isQuark(name) && isAnti(name))

// of a hadron
const heaviestQuark = (content) =>
  content.reduce((one, other) => weightOf(other) > weightOf(one) ? other : one)

const baryonOf = (quarks) =>
  BARYONS[[...quarks].sort((a, b) => weightOf(a) - weightOf(b)).join('')]

// the name of what these particles make together, undefined if it has none.
// Two gluons and more are a glueball. In a hadron gluons do not count: one
// may be a link of its rope till it is taken in (see ../scene/breaking.js)
function compositeName (content) {
  if (content.length < 2) return undefined
  if (content.every(name => name === 'g')) return GLUEBALL
  if (content.every(isLepton)) return POSITRONIUM

  const quarks = quarksOf(content)
  const antiquarks = antiquarksOf(content).map(withoutBar)

  if (quarks.length === 1 && antiquarks.length === 1) return MESONS[quarks[0] + antiquarks[0]]
  if (quarks.length === 3 && antiquarks.length === 0) return baryonOf(quarks)
  if (quarks.length === 0 && antiquarks.length === 3) {
    const name = baryonOf(antiquarks)
    return name === undefined ? undefined : antibaryon(name)
  }

  return undefined
}

// the antiparticle of any one, elementary or composite, by its name: some
// are their own
const antiparticle = (name) => isElementary(name)
  ? PARTICLES[name].anti ?? name
  : compositeName(CONTENTS[name][0].map(antiparticle))

// what one may become is a list of its ways, [weight, ...names], as often as
// in nature (see pickWeighted). A table of ways goes for the antiparticles
// too: they become the antiparticles of what the particles become
const withAntiparticles = (table) => ({
  ...Object.fromEntries(Object.entries(table).map(([name, ways]) => [
    antiparticle(name),
    ways.map(([weight, ...names]) => [weight, ...names.map(antiparticle)])
  ])),
  ...table
})

// a light quark, born where a rope breaks or pulled out of the palette:
// s is half as often as u or d
function lightQuark () {
  const random = Math.random()
  return random < 0.4 ? 'u' : random < 0.8 ? 'd' : 's'
}

// what the rope pulls out of the palette for a quark, half of the times
// each: an antiquark, a meson, or two quarks, a baryon; for an antiquark the
// antiparticles of these. The antiquark of the quark itself, as in J/ψ, is
// one of four mesons
function partnersFor (name) {
  const flavor = withoutBar(name)
  const partners = Math.random() < 0.5
    ? [bar(Math.random() < 0.25 ? flavor : lightQuark())]
    : [lightQuark(), lightQuark()]

  return isAnti(name) ? partners.map(antiparticle) : partners
}

export {
  GLUEBALL, POSITRONIUM, antiparticle, antiquarksOf, compositeName, contentsOf, heaviestQuark,
  lightQuark, partnersFor, quarksOf, someContent, withAntiparticles
}
