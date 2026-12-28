import { isQuark } from '../nature/particles.js'
import { randomOf } from '../random.js'
import { JUNCTION_REST, REST, link, tie } from './ropes.js'
import { scene } from './scene.js'

let nextId = 0

// the color charge is a number, 0, 1 or 2, of a color or an anticolor (see
// scene.js)
const randomColor = () => Math.floor(Math.random() * 3)

const makeParticle = (name, { x, y }, color) => ({
  id: nextId++, name, color, x, y, vx: 0, vy: 0, held: false, pinned: false, born: scene.now, age: 0
})

// a particle that changes its kind: its time starts anew
function become (particle, name) {
  particle.name = name
  particle.age = 0
}

const gluonOf = (color, anticolor, point) => ({ ...makeParticle('g', point, color), anticolor })

// a gluon alone carries a color and an anticolor of another one
function makeGluon (point) {
  const color = randomColor()

  return gluonOf(color, (color + randomOf([1, 2])) % 3, point)
}

// an elementary particle by its name
function makeElementary (name, point) {
  if (name === 'g') return makeGluon(point)

  return makeParticle(name, point, isQuark(name) ? randomColor() : undefined)
}

// a composite one by its content (see ../nature/hadrons.js), snug at the
// point; it is put on the scene
function makeComposite (content, point) {
  if (content.every(name => name === 'g')) return makeGlueball(point)
  if (!content.every(isQuark)) return makePositronium(point)

  return content.length === 2 ? makeMeson(content, point) : makeBaryon(content, point)
}

// a quark and an antiquark of its anticolor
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

// three quarks of the three colors around their junction, for an antibaryon
// three antiquarks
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

// the two others of a glueball by its first gluon, at these points, and the
// ring of ropes: the gluon has a color a and an anticolor b̄, the second one
// the third color c and anticolor ā, the last one b and c̄; each rope carries
// the color the next one has as its anticolor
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

// an electron and a positron are bound by a rope that is not seen
function bind (electron, positron) {
  scene.ropes.push({ ...link(electron, positron), bond: true })
}

export {
  become, bind, closeRing, makeComposite, makeElementary, makeJunction, makeParticle
}
