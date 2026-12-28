import { BRIGHT, CANVAS, darkColor, lineColor, textColor } from '../../../common/colors.js'
import { lifetimeOf } from '../nature/decays.js'
import { withoutBar } from '../nature/names.js'
import { isAnti, isQuark } from '../nature/particles.js'
import { ageOf } from '../scene/decays.js'
import {
  GLUON_RADIUS, MARGIN, PARTICLE_RADIUS, SIZE, distanceBetween, radiusOf
} from '../scene/field.js'
import { circleOf, groups, nameOf } from '../scene/groups.js'
import { scene } from '../scene/scene.js'
import { fillLabel } from './label.js'
import { drawName, drawPalette } from './palette.js'

// the color charge, by its number: a quark has one of the colors, an
// antiquark one of the anticolors, a gluon a color and an anticolor
const COLORS = ['#e06464', '#64c864', '#6490e6'] // red, green, blue
const ANTICOLORS = ['#64d2d2', '#d264d2', '#e6d264'] // cyan, magenta, yellow

const TOP = -Math.PI / 2

// the field is of the color of the canvas in its frame; the held particles
// are over all, but the name of a cell
function render (ctx) {
  const held = scene.particles.filter(particle => particle.held)

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)

  ctx.fillStyle = CANVAS
  ctx.fillRect(MARGIN, MARGIN, SIZE, SIZE)

  ctx.save()
  ctx.beginPath()
  ctx.rect(MARGIN, MARGIN, SIZE, SIZE)
  ctx.clip()
  drawScene(ctx)
  ctx.restore()

  ctx.strokeStyle = lineColor()
  ctx.lineWidth = 1
  ctx.strokeRect(MARGIN, MARGIN, SIZE, SIZE)

  drawPalette(ctx)
  held.forEach(particle => drawParticle(ctx, particle))
  if (held.length === 0) drawName(ctx)
}

// the ropes, the circles of the hadrons and the particles but the held
// ones, in their order, so the top one is drawn last; the one being taken in
// goes under the one that takes it
function drawScene (ctx) {
  const { particles, ropes, reactions } = scene
  const captured = particles.filter(({ capture }) => capture !== undefined)
  const others = particles.filter(({ held, capture }) => !held && capture === undefined)

  ropes.filter(rope => !rope.bond).forEach(rope => drawRope(ctx, rope))
  particles.filter(({ anchor }) => anchor !== undefined)
    .forEach(particle => drawRope(ctx, paletteRope(particle)))

  groups().forEach(group => drawHadron(ctx, group))

  captured.forEach(particle => drawParticle(ctx, particle))
  others.forEach(particle => drawParticle(ctx, particle))

  captured.forEach(particle => drawCapture(ctx, particle))
  reactions.forEach(reaction => drawReaction(ctx, reaction))
}

// a rope to the palette goes on from a quark to what is under it, and to
// an antiquark or a gluon from its quark there
function paletteRope (particle) {
  const { name, color, anticolor, anchor } = particle
  if (name === 'g') return { from: anchor, to: particle, color: anticolor }

  return isAnti(name)
    ? { from: anchor, to: particle, color }
    : { from: particle, to: anchor, color }
}

// a gluon is a small dot with no letter, the same as a link of a rope, three
// times smaller than it is on the scene, px
const DOT_RADIUS = GLUON_RADIUS / 3

const seenRadiusOf = (end) => end.name === 'g' ? DOT_RADIUS : radiusOf(end)

// a rope is a chain of gluons of the color it carries and its anticolor,
// this far from each other, px, from the edge of a particle to the edge of
// the other, or to the point where it meets others
const LINK_STEP = 10

function drawRope (ctx, { from, to, color }) {
  const length = distanceBetween(from, to)
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  const start = seenRadiusOf(from) + LINK_STEP / 2

  for (let along = start; along < length - seenRadiusOf(to); along += LINK_STEP) {
    const x = from.x + (to.x - from.x) * along / length
    const y = from.y + (to.y - from.y) * along / length

    drawGluon(ctx, { x, y, color, anticolor: color }, angle)
  }
}

// a gluon is half its color and half its anticolor: the anticolor half
// looks back along the rope to the quark it goes from, the color half on
// to the antiquark or the junction, so each half meets its anticolor
function drawGluon (ctx, { x, y, color, anticolor }, angle) {
  ctx.fillStyle = COLORS[color]
  ctx.beginPath()
  ctx.arc(x, y, DOT_RADIUS, angle - Math.PI / 2, angle + Math.PI / 2)
  ctx.fill()

  ctx.fillStyle = ANTICOLORS[anticolor]
  ctx.beginPath()
  ctx.arc(x, y, DOT_RADIUS, angle + Math.PI / 2, angle + 3 * Math.PI / 2)
  ctx.fill()
}

// the gluon of the palette looks from its quark to its antiquark, and
// before it has them, from the palette
function gluonAngle (gluon) {
  const back = scene.ropes.find(rope => rope.to === gluon)?.from ?? gluon.anchor ?? gluon
  const on = scene.ropes.find(rope => rope.from === gluon)?.to ?? gluon

  return Math.atan2(on.y - back.y, on.x - back.x)
}

// an arc of a circle of the color, as thick as the circle of a hadron
function strokeArc (ctx, { x, y, r }, from, to, color, width = 1.5) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(x, y, r, from, to)
  ctx.stroke()
}

// the circle of a snug hadron with its name above. The circle of one that
// decays is its timer: it grows dim clockwise from the top, as the rim of
// a particle
function drawHadron (ctx, group) {
  const circle = circleOf(group)
  if (circle === undefined) return

  const name = nameOf(group)
  const lifetime = lifetimeOf(name)
  const lived = lifetime === undefined ? 0 : ageOf(group) / lifetime
  const dimTo = TOP + 2 * Math.PI * lived

  strokeArc(ctx, circle, dimTo, TOP + 2 * Math.PI, textColor(0.6))
  strokeArc(ctx, circle, TOP, dimTo, textColor(0.2))

  if (name === undefined) return

  ctx.fillStyle = BRIGHT
  fillLabel(ctx, name, circle.x, circle.y - circle.r - 12, 16)
}

// the ring of a capture or a reaction goes this far past the middles of
// the particles in it: just past their edges, px
const RING_GAP = PARTICLE_RADIUS + 4

const drawRing = (ctx, circle) => strokeArc(ctx, circle, 0, 2 * Math.PI, BRIGHT)

// around the one taken in and the one that takes it
function drawCapture (ctx, taken) {
  const { by } = taken.capture

  drawRing(ctx, {
    x: (taken.x + by.x) / 2,
    y: (taken.y + by.y) / 2,
    r: distanceBetween(taken, by) / 2 + RING_GAP
  })
}

// the ring of a reaction shrinks from around what reacts onto its middle,
// a photon always in it as both shrink at the same rate
function drawReaction (ctx, { circle, center, time, duration }) {
  const left = 1 - Math.min(time / duration, 1)

  drawRing(ctx, {
    x: center.x + circle.dx * left,
    y: center.y + circle.dy * left,
    r: circle.r * left + RING_GAP
  })
}

// the time a particle has lived of its life: a dim rim over its edge, this
// thick, px, longer and longer clockwise from the top, all round when it
// decays
const RIM = 3

function drawTimer (ctx, { name, x, y, age }) {
  const lifetime = lifetimeOf(name)
  if (lifetime === undefined) return

  const rim = { x, y, r: PARTICLE_RADIUS - RIM / 2 }
  strokeArc(ctx, rim, TOP, TOP + 2 * Math.PI * age / lifetime, darkColor(0.4), RIM)
}

// a gluon is a link of a rope; a quark is of its color, the others of the
// color of the site, a virtual W is pale. One that decays has its timer
function drawParticle (ctx, particle) {
  const { name, color, x, y } = particle

  if (name === 'g') {
    drawGluon(ctx, particle, gluonAngle(particle))
    return
  }

  ctx.globalAlpha = particle.virtual ? 0.5 : 1

  ctx.fillStyle = isQuark(name) ? (isAnti(name) ? ANTICOLORS : COLORS)[color] : textColor()
  ctx.beginPath()
  ctx.arc(x, y, PARTICLE_RADIUS, 0, 2 * Math.PI)
  ctx.fill()

  drawTimer(ctx, particle)

  ctx.fillStyle = darkColor()
  fillLabel(ctx, name, x, y + 1, withoutBar(name).length > 1 ? 16 : 18)

  ctx.globalAlpha = 1
}

export { render }
