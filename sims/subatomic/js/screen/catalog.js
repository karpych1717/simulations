import {
  GLUEBALL, POSITRONIUM, antiparticle, contentsOf, heaviestQuark
} from '../nature/hadrons.js'
import { withoutBar } from '../nature/names.js'
import { PARTICLES, isElementary, isQuark } from '../nature/particles.js'

// the particles there are to take: the cells of the palette, that are listed in
// the tables of the bestiary too

// as in the chart of the Standard Model
const ELEMENTARY_ROWS = [
  ['u', 'c', 't', 'g', 'H'],
  ['d', 's', 'b', 'γ'],
  ['e⁻', 'μ⁻', 'τ⁻', 'Z'],
  ['νₑ', 'νμ', 'ντ', 'W⁺']
]

// the hadrons go by their heaviest quark: the light ones, then with s, c and b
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

// the baryons with c and b
const HEAVY_ROWS = [
  ['Λc⁺', 'Σc⁺⁺', 'Σc⁰', 'Ξc⁺', 'Ξc⁰'],
  ['Ωc⁰', 'Ξcc⁺⁺', 'Ξcc⁺', 'Ωcc⁺'],
  ['Λb⁰', 'Σb⁺', 'Σb⁻', 'Ξb⁰', 'Ξb⁻'],
  ['Ωb⁻']
]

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

// by the particle; the ones that are not here have the same name as it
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

// the key of the group of a particle:
// - of an elementary one its kind;
// - of a hadron its heaviest quark, s, c or b, or 'light';
// - each of the others is alone
function cellGroup (name) {
  if (isElementary(name)) return PARTICLES[name].kind

  const [content] = contentsOf(name)
  if (!content.every(isQuark)) return name

  const heaviest = withoutBar(heaviestQuark(content))
  return ['s', 'c', 'b'].includes(heaviest) ? heaviest : 'light'
}

const LEPTON_BACK = 'rgba(90, 200, 130, 0.17)' // green
const BOSON_BACK = 'rgba(230, 140, 90, 0.2)' // orange

// the background of a cell by its group, the elementary ones as on the chart
const BACKS = {
  quark: 'rgba(170, 110, 230, 0.2)', // violet
  lepton: LEPTON_BACK,
  boson: BOSON_BACK,
  light: 'rgba(100, 140, 230, 0.2)', // blue
  s: 'rgba(80, 190, 190, 0.18)', // teal
  c: 'rgba(200, 170, 80, 0.18)', // amber
  b: 'rgba(220, 100, 110, 0.2)', // red
  [POSITRONIUM]: LEPTON_BACK,
  [GLUEBALL]: BOSON_BACK
}

// a cell of the particle or of its antiparticle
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
    contents: contentsOf(symbol) // undefined for an elementary one
  }
}

// a set is [cells of the particles, cells of their antiparticles], in the same
// order
const setOf = (rows) => [false, true].map(isAnti =>
  rows.flatMap((row, r) => row.map((particle, c) => cellOf(particle, isAnti, r, c)))
)

const ELEMENTARY_SET = setOf(ELEMENTARY_ROWS)
const MESON_SET = setOf(MESON_ROWS)
const BARYON_SET = setOf(BARYON_ROWS)
const HEAVY_SET = setOf(HEAVY_ROWS)
const OTHER_SET = setOf(OTHER_ROWS)

export { BARYON_SET, ELEMENTARY_SET, HEAVY_SET, MESON_SET, OTHER_SET }
