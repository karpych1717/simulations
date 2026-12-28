// the names of the particles as strings: an antiparticle has a bar over the
// first letter of its name
const MACRON = '\u0304'

const bar = (name) => name[0] + MACRON + name.slice(1)

const hasBar = (name) => name[1] === MACRON

const withoutBar = (name) => name.replace(MACRON, '')

// the index after the first letter of a name: the flavor of a neutrino,
// e, μ or τ, or the heavy quarks of a hadron, s, c or b, as in Dₛ⁺, Λc⁺
// and Ξcc⁺⁺. Unicode has a subscript e and s, from other fonts, but no
// others, so all are drawn the same way, smaller and lower (see label.js)
const INDEXES = { ₑ: 'e', μ: 'μ', τ: 'τ', ₛ: 's', c: 'c', b: 'b' }

// a name without a bar is its letters, its index and the rest, the charge,
// the latter two may be none
function splitIndex (label) {
  let end = 1
  while (INDEXES[label[end]] !== undefined) end++

  return end === 1
    ? [label, '', '']
    : [label[0], [...label.slice(1, end)].map(letter => INDEXES[letter]).join(''), label.slice(end)]
}

export { bar, hasBar, splitIndex, withoutBar }
