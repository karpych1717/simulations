// an antiparticle has a bar over the first letter of its name
const MACRON = '\u0304'

const bar = (name) => name[0] + MACRON + name.slice(1)

const hasBar = (name) => name[1] === MACRON

const withoutBar = (name) => name.replace(MACRON, '')

// the index after the first letter of a name: the flavor of a neutrino or the
// heavy quarks of a hadron, as in Dₛ⁺ and Ξcc⁺⁺. Unicode has only some of the
// subscripts, so all are drawn by plain letters, smaller and lower (see
// ../screen/label.js)
const INDEXES = { ₑ: 'e', μ: 'μ', τ: 'τ', ₛ: 's', c: 'c', b: 'b' }

// a name without its bar into [letters, index, charge], the last two may be ''
function splitIndex (label) {
  let end = 1
  while (INDEXES[label[end]] !== undefined) end++

  return end === 1
    ? [label, '', '']
    : [label[0], [...label.slice(1, end)].map(letter => INDEXES[letter]).join(''), label.slice(end)]
}

export { bar, hasBar, splitIndex, withoutBar }
