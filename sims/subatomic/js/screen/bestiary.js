import { hasBar, splitIndex, withoutBar } from '../nature/names.js'
import { isQuark } from '../nature/particles.js'
import { SETS } from './bestiary_texts.js'

// the bestiary under the canvas: a button for each set, and the chosen one:
// what such particles are, then its groups, each with what it is and the
// list of its particles, a particle a row: its symbol, its name, for
// a hadron its quarks, and its antiparticle

const make = (tag, className, text) => {
  const element = document.createElement(tag)
  if (className !== undefined) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

// a letter with a bar over it, as on the canvas (see label.js): an eighth
// of the size over the top of the letter, a twelfth thick. The styles draw
// it down from the top of the span, the ascent of its font over the
// baseline, so it is put by the heights of the letter and the font
const BAR_GAP = 1 / 8
const BAR_WIDTH = 1 / 12
const metrics = document.createElement('canvas').getContext('2d')

function barOver (letter) {
  const span = make('span', 'bar', letter)

  metrics.font = '100px ' + getComputedStyle(document.getElementById('bestiary')).fontFamily
  const { fontBoundingBoxAscent, actualBoundingBoxAscent } = metrics.measureText(letter)
  const top = (fontBoundingBoxAscent - actualBoundingBoxAscent) / 100 - BAR_GAP - BAR_WIDTH / 2

  span.style.setProperty('--bar-top', top + 'em')
  return span
}

// a symbol with the bar over its first letter drawn by the styles, as the
// fonts put the combining one off some letters, and its index a subscript
function symbolOf (symbol) {
  const span = make('span')
  const [letters, index, rest] = splitIndex(withoutBar(symbol))

  span.append(hasBar(symbol) ? barOver(letters[0]) : letters[0], letters.slice(1))
  if (index !== '') span.append(make('sub', undefined, index))
  span.append(rest)

  return span
}

// the quarks of a hadron, an antiquark with a bar, of π⁰ both ways
function quarksCell ({ contents }) {
  const cell = make('td')
  cell.append('кварки ')
  contents.forEach((content, i) => {
    if (i > 0) cell.append(' або ')
    cell.append(...content.map(symbolOf))
  })
  return cell
}

function rowOf (entry) {
  const { symbol, name, anti } = entry
  const row = make('tr')
  const [sign, title, antiparticle] = [0, 1, 2].map(() => make('td'))

  sign.append(symbolOf(symbol))
  title.textContent = name
  if (anti === symbol) antiparticle.textContent = 'сам собі античастинка'
  else antiparticle.append('античастинка ', symbolOf(anti))

  row.append(sign, title)
  if (entry.contents?.[0].every(isQuark)) row.append(quarksCell(entry))
  row.append(antiparticle)
  return row
}

// a group is a table of tiles of the background of its cells in the palette
function listOf (entries) {
  const list = make('table', 'bestiary-list')
  list.style.setProperty('--tile', entries[0].back)
  list.append(...entries.map(rowOf))
  return list
}

// the particles of a set, each with the symbol of its antiparticle, the same
// for its own one
const entriesOf = ([particles, antiparticles]) =>
  particles.map((cell, i) => ({ ...cell, anti: antiparticles[i].symbol }))

const byColumn = (a, b) => a.column - b.column || a.row - b.row

function setOf ({ cells, byColumns, intro, groups }) {
  const entries = entriesOf(cells)
  if (byColumns) entries.sort(byColumn)

  return [
    make('p', undefined, intro),
    ...groups.flatMap(group => [
      make('h3', 'bestiary-group', group.name),
      make('p', undefined, group.intro),
      listOf(entries.filter(entry => entry.group === group.key))
    ])
  ]
}

const buttons = make('div', 'bestiary-sets')
const setView = make('div')

const choices = SETS.map((set, i) => {
  const button = make('button', undefined, set.name)
  button.type = 'button'
  button.addEventListener('click', () => choose(i))
  return button
})

function choose (chosen) {
  choices.forEach((button, i) => button.setAttribute('aria-pressed', i === chosen))
  setView.replaceChildren(...setOf(SETS[chosen]))
}

buttons.append(...choices)
document.getElementById('bestiary').append(buttons, setView)
choose(0)
