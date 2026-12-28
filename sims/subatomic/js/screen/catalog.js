import {
  GLUEBALL, POSITRONIUM, antiparticle, contentsOf, heaviestQuark
} from '../nature/hadrons.js'
import { withoutBar } from '../nature/names.js'
import { PARTICLES, isElementary, isQuark } from '../nature/particles.js'

// the particles there are to take, with their names and colors: the palette
// draws them as its cells, the bestiary lists them in its tables

// the elementary particles as in the chart of the Standard Model: three
// columns of generations of quarks and leptons, the gauge bosons, the Higgs
const ELEMENTARY_ROWS = [
  ['u', 'c', 't', 'g', 'H'],
  ['d', 's', 'b', 'γ'],
  ['e⁻', 'μ⁻', 'τ⁻', 'Z'],
  ['νₑ', 'νμ', 'ντ', 'W⁺']
]

// the mesons and the baryons by rows: the light ones, then with s, c and
// b quarks, by the heaviest one, so φ, of s and s̄, is a strange one
const MESON_ROWS = [
  ['π⁺', 'π⁰'],
  ['K⁺', 'K⁰', 'φ'],
  ['D⁰', 'D⁺', 'Dₛ⁺', 'J/ψ'],
  ['B⁺', 'B⁰', 'Bₛ⁰', 'Bc⁺', 'Υ']
]

const BARYON_ROWS = [
  ['p', 'n', 'Δ⁺⁺', 'Δ⁻'],
  ['Λ', 'Σ⁺', 'Σ⁻', 'Ξ⁰', 'Ξ⁻'],
  ['Ω⁻']
]

// the ones with c, then with b
const HEAVY_ROWS = [
  ['Λc⁺', 'Σc⁺⁺', 'Σc⁰', 'Ξc⁺', 'Ξc⁰'],
  ['Ωc⁰', 'Ξcc⁺⁺', 'Ξcc⁺', 'Ωcc⁺'],
  ['Λb⁰', 'Σb⁺', 'Σb⁻', 'Ξb⁰', 'Ξb⁻'],
  ['Ωb⁻']
]

// the ones put together of no quarks
const OTHER_ROWS = [[POSITRONIUM, GLUEBALL]]

const NAMES = {
  u: 'верхній кварк',
  d: 'нижній кварк',
  c: 'чарівний кварк',
  s: 'дивний кварк',
  t: 'істинний кварк',
  b: 'красивий кварк',
  'e⁻': 'електрон',
  'μ⁻': 'мюон',
  'τ⁻': 'тау-лептон',
  νₑ: 'електронне нейтрино',
  νμ: 'мюонне нейтрино',
  ντ: 'тау-нейтрино',
  g: 'глюон',
  γ: 'фотон',
  Z: 'Z-бозон',
  'W⁺': 'W-бозон',
  H: 'бозон Гіггса',

  'π⁺': 'позитивний піон',
  'π⁰': 'нейтральний піон',
  φ: 'фі-мезон',
  'K⁺': 'позитивний каон',
  'K⁰': 'нейтральний каон',
  'D⁰': 'нейтральний D-мезон',
  'D⁺': 'заряджений D-мезон',
  'Dₛ⁺': 'дивний D-мезон',
  'J/ψ': 'джей-псі-мезон',
  'B⁺': 'заряджений B-мезон',
  'B⁰': 'нейтральний B-мезон',
  'Bₛ⁰': 'дивний B-мезон',
  'Bc⁺': 'чарівний B-мезон',
  Υ: 'іпсилон-мезон',
  p: 'протон',
  n: 'нейтрон',
  'Δ⁺⁺': 'дельта-плюс-плюс',
  'Δ⁻': 'дельта-мінус',
  Λ: 'лямбда-баріон',
  'Σ⁺': 'сигма-плюс',
  'Σ⁻': 'сигма-мінус',
  'Ξ⁰': 'ксі-нуль',
  'Ξ⁻': 'ксі-мінус',
  'Ω⁻': 'омега-мінус',
  'Λc⁺': 'чарівна лямбда',
  'Σc⁺⁺': 'чарівна сигма-плюс-плюс',
  'Σc⁰': 'чарівна сигма-нуль',
  'Ξc⁺': 'чарівний ксі-плюс',
  'Ξc⁰': 'чарівний ксі-нуль',
  'Ωc⁰': 'чарівна омега',
  'Ξcc⁺⁺': 'двічі чарівний ксі-плюс-плюс',
  'Ξcc⁺': 'двічі чарівний ксі-плюс',
  'Ωcc⁺': 'двічі чарівна омега',
  'Λb⁰': 'красива лямбда',
  'Σb⁺': 'красива сигма-плюс',
  'Σb⁻': 'красива сигма-мінус',
  'Ξb⁰': 'красивий ксі-нуль',
  'Ξb⁻': 'красивий ксі-мінус',
  'Ωb⁻': 'красива омега',

  [POSITRONIUM]: 'позитроній',
  [GLUEBALL]: 'глюбол'
}

// the names of the antiparticles, by the particle: one that is its own
// antiparticle keeps its name, and so does W⁻
const ANTI_NAMES = {
  u: 'верхній антикварк',
  d: 'нижній антикварк',
  c: 'чарівний антикварк',
  s: 'дивний антикварк',
  t: 'істинний антикварк',
  b: 'красивий антикварк',
  'e⁻': 'позитрон',
  'μ⁻': 'антимюон',
  'τ⁻': 'антитау-лептон',
  νₑ: 'електронне антинейтрино',
  νμ: 'мюонне антинейтрино',
  ντ: 'тау-антинейтрино',

  'π⁺': 'негативний піон',
  'K⁺': 'негативний каон',
  'K⁰': 'нейтральний антикаон',
  'D⁰': 'нейтральний анти-D-мезон',
  'D⁺': 'заряджений анти-D-мезон',
  'Dₛ⁺': 'дивний анти-D-мезон',
  'B⁺': 'заряджений анти-B-мезон',
  'B⁰': 'нейтральний анти-B-мезон',
  'Bₛ⁰': 'дивний анти-B-мезон',
  'Bc⁺': 'чарівний анти-B-мезон',
  p: 'антипротон',
  n: 'антинейтрон',
  'Δ⁺⁺': 'антидельта-мінус-мінус',
  'Δ⁻': 'антидельта-плюс',
  Λ: 'антилямбда-баріон',
  'Σ⁺': 'антисигма-мінус',
  'Σ⁻': 'антисигма-плюс',
  'Ξ⁰': 'антиксі-нуль',
  'Ξ⁻': 'антиксі-плюс',
  'Ω⁻': 'антиомега-плюс',
  'Λc⁺': 'чарівна антилямбда',
  'Σc⁺⁺': 'чарівна антисигма-мінус-мінус',
  'Σc⁰': 'чарівна антисигма-нуль',
  'Ξc⁺': 'чарівний антиксі-мінус',
  'Ξc⁰': 'чарівний антиксі-нуль',
  'Ωc⁰': 'чарівна антиомега',
  'Ξcc⁺⁺': 'двічі чарівний антиксі-мінус-мінус',
  'Ξcc⁺': 'двічі чарівний антиксі-мінус',
  'Ωcc⁺': 'двічі чарівна антиомега',
  'Λb⁰': 'красива антилямбда',
  'Σb⁺': 'красива антисигма-мінус',
  'Σb⁻': 'красива антисигма-плюс',
  'Ξb⁰': 'красивий антиксі-нуль',
  'Ξb⁻': 'красивий антиксі-плюс',
  'Ωb⁻': 'красива антиомега'
}

// the group of a particle: the kind of an elementary one, the heaviest
// quark of a hadron, s, c or b, else it is light, the others are each its own
function cellGroup (name) {
  if (isElementary(name)) return PARTICLES[name].kind

  const [content] = contentsOf(name)
  if (!content.every(isQuark)) return name

  const heaviest = withoutBar(heaviestQuark(content))
  return ['s', 'c', 'b'].includes(heaviest) ? heaviest : 'light'
}

// the background of a cell by its group: as on the chart the quarks are
// violet, the leptons green, the bosons orange; the hadrons of the light
// quarks blue, with s teal, with c amber, with b red
const LEPTON_BACK = 'rgba(90, 200, 130, 0.17)'
const BOSON_BACK = 'rgba(230, 140, 90, 0.2)'

const BACKS = {
  quark: 'rgba(170, 110, 230, 0.2)',
  lepton: LEPTON_BACK,
  boson: BOSON_BACK,
  light: 'rgba(100, 140, 230, 0.2)',
  s: 'rgba(80, 190, 190, 0.18)',
  c: 'rgba(200, 170, 80, 0.18)',
  b: 'rgba(220, 100, 110, 0.2)',
  [POSITRONIUM]: LEPTON_BACK,
  [GLUEBALL]: BOSON_BACK
}

// a cell of the particle or of its antiparticle: its symbol, its name, its
// group and background, its place, and the contents of a composite one, all
// the ways it is made (see ../nature/hadrons.js)
function cellOf (particle, isAnti, row, column) {
  const symbol = isAnti ? antiparticle(particle) : particle
  const group = cellGroup(particle)

  return {
    symbol,
    name: (isAnti ? ANTI_NAMES[particle] : undefined) ?? NAMES[particle],
    group,
    back: BACKS[group],
    row,
    column,
    contents: contentsOf(symbol)
  }
}

// a set is the cells of the particles and of their antiparticles, in the
// same order
const setOf = (rows) => [false, true].map(isAnti =>
  rows.flatMap((row, r) => row.map((particle, c) => cellOf(particle, isAnti, r, c)))
)

const ELEMENTARY_SET = setOf(ELEMENTARY_ROWS)
const MESON_SET = setOf(MESON_ROWS)
const BARYON_SET = setOf(BARYON_ROWS)
const HEAVY_SET = setOf(HEAVY_ROWS)
const OTHER_SET = setOf(OTHER_ROWS)

export { BARYON_SET, ELEMENTARY_SET, HEAVY_SET, MESON_SET, OTHER_SET }
