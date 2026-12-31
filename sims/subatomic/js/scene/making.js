import { isQuark } from '../nature/particles.js'
import { randomOf } from '../random.js'
import { JUNCTION_REST, REST, link, tie } from './ropes.js'
import { scene } from './scene.js'

let nextId = 0

// see scene.js
const randomColor = () => Math.floor(Math.random() * 3)

const makeParticle = (name, { x, y }, color) => ({
  id: nextId++, name, color, x, y, vx: 0, vy: 0, held: false, pinned: false, born: scene.now, age: 0
})

// its time starts anew
function become (particle, name) {
  particle.name = name
  particle.age = 0
}

const gluonOf = (color, anticolor, point) => ({ ...makeParticle('g', point, color), anticolor })

// it carries a color and the anticolor of another one
function makeGluon (point) {
  const color = randomColor()

  return gluonOf(color, (color + randomOf([1, 2])) % 3, point)
}

function makeElementary (name, point) {
  if (name === 'g') return makeGluon(point)

  return makeParticle(name, point, isQuark(name) ? randomColor() : undefined)
}

// by its content (see ../nature/hadrons.js), snug around the point; it is put on
// the scene, the elementary one is not
function makeComposite (content, point) {
  if (content.every(name => name === 'g')) return makeGlueball(point)
  if (!content.every(isQuark)) return makePositronium(point)

  return content.length === 2 ? makeMeson(content, point) : makeBaryon(content, point)
}

// the antiquark has the anticolor of the quark
function makeMeson (content, { x, y }) {
  const color = randomColor()
  const [quark, antiquark] = content.map((name, i) =>
    makeParticle(name, { x: x + (i - 0.5) * REST, y }, color)
  )

  scene.particles.push(quark, antiquark)
  scene.ropes.push(tie(quark, antiquark))
  return [quark, antiquark]
}

const makeJunction = ({ x, y }) => ({ isJunction: true, x, y })

// one of the three corners of a triangle around the point
function cornerOf ({ x, y }, i, radius) {
  const angle = -Math.PI / 2 + i * 2 * Math.PI / 3

  return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) }
}

// the quarks, or the antiquarks, have the three colors
function makeBaryon (content, point) {
  const color = randomColor()
  const junction = makeJunction(point)
  const quarks = content.map((name, i) =>
    makeParticle(name, cornerOf(point, i, JUNCTION_REST), (color + i) % 3)
  )

  scene.junctions.push(junction)
  scene.particles.push(...quarks)
  scene.ropes.push(...quarks.map(quark => tie(quark, junction)))
  return quarks
}

// a glueball by its first gluon: two others at the points and the ring of the
// ropes. By their colors the three are ab̄, cā and bc̄, and each rope carries the
// color that the gluon at its end has as its anticolor
function closeRing (gluon, one, other) {
  const { color, anticolor } = gluon
  const third = 3 - color - anticolor
  const second = gluonOf(third, color, one)
  const last = gluonOf(anticolor, third, other)

  return {
    others: [second, last],
    ring: [link(gluon, second, color), link(second, last, third), link(last, gluon, anticolor)]
  }
}

function makeGlueball (point) {
  const [top, right, left] = [0, 1, 2].map(i => cornerOf(point, i, REST / Math.sqrt(3)))
  const gluon = makeGluon(top)
  const { others, ring } = closeRing(gluon, right, left)

  scene.particles.push(gluon, ...others)
  scene.ropes.push(...ring)
  return [gluon, ...others]
}

function makePositronium ({ x, y }) {
  const electron = makeParticle('e⁻', { x: x - REST / 2, y })
  const positron = makeParticle('e⁺', { x: x + REST / 2, y })

  scene.particles.push(electron, positron)
  bind(electron, positron)
  return [electron, positron]
}

// see the ropes in scene.js
function bind (electron, positron) {
  scene.ropes.push({ ...link(electron, positron), bond: true })
}

export {
  become, bind, closeRing, makeComposite, makeElementary, makeJunction, makeParticle
}
