import { bar } from './names.js'

// the elementary particles by their names, as in the chart of the Standard
// Model: the kind; the charge, in thirds of the charge of a proton; the
// antiparticle, if one is not its own
const CHART = {
  u: { kind: 'quark', charge: 2, anti: bar('u') },
  d: { kind: 'quark', charge: -1, anti: bar('d') },
  c: { kind: 'quark', charge: 2, anti: bar('c') },
  s: { kind: 'quark', charge: -1, anti: bar('s') },
  t: { kind: 'quark', charge: 2, anti: bar('t') },
  b: { kind: 'quark', charge: -1, anti: bar('b') },

  'e⁻': { kind: 'lepton', charge: -3, anti: 'e⁺' },
  'μ⁻': { kind: 'lepton', charge: -3, anti: 'μ⁺' },
  'τ⁻': { kind: 'lepton', charge: -3, anti: 'τ⁺' },
  νₑ: { kind: 'lepton', charge: 0, anti: bar('νₑ') },
  νμ: { kind: 'lepton', charge: 0, anti: bar('νμ') },
  ντ: { kind: 'lepton', charge: 0, anti: bar('ντ') },

  g: { kind: 'boson', charge: 0 },
  γ: { kind: 'boson', charge: 0 },
  Z: { kind: 'boson', charge: 0 },
  'W⁺': { kind: 'boson', charge: 3, anti: 'W⁻' },
  H: { kind: 'boson', charge: 0 }
}

const ANTIPARTICLES = Object.fromEntries(Object.entries(CHART)
  .filter(([, { anti }]) => anti !== undefined)
  .map(([name, { kind, charge, anti }]) =>
    [anti, { kind, charge: -charge, anti: name, isAnti: true }]
  )
)

const PARTICLES = { ...CHART, ...ANTIPARTICLES }

const isElementary = (name) => PARTICLES[name] !== undefined

const isAnti = (name) => PARTICLES[name]?.isAnti === true

// of both signs: a quark or an antiquark
const isQuark = (name) => PARTICLES[name]?.kind === 'quark'

const isLepton = (name) => PARTICLES[name]?.kind === 'lepton'

const isNeutrino = (name) => isLepton(name) && PARTICLES[name].charge === 0

// the photon and the neutrinos fly free: they take part in no forces of
// the scene
const isFree = (name) => name === 'γ' || isNeutrino(name)

export {
  PARTICLES, isAnti, isElementary, isFree, isLepton, isNeutrino, isQuark
}
