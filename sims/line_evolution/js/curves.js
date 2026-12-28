// the curves and their evolution: no canvas and no controls here

const MAX_HARMONICS = 40

// a channel of a color not too dark for the black axes
const randomChannel = () => 50 + Math.floor(206 * Math.random())

// a Fourier series: a constant and a cosine with a sine for every harmonic.
// Only the first harmonics are in use, as many as the settings say
class Curve {
  constructor () {
    this.a0 = 0
    this.a = new Array(MAX_HARMONICS).fill(0)
    this.b = new Array(MAX_HARMONICS).fill(0)

    this.color = `rgb(${randomChannel()},${randomChannel()},${randomChannel()})`
  }

  at (x, harmonics) {
    let sum = this.a0

    for (let i = 0; i < harmonics; i++) {
      sum += this.a[i] * Math.cos((i + 1) * x)
      sum += this.b[i] * Math.sin((i + 1) * x)
    }

    return sum
  }

  // the sum of the squares of its distances from the points
  errorOn (points, harmonics) {
    let error = 0
    for (const { x, y } of points) error += (y - this.at(x, harmonics)) ** 2

    return error
  }

  // every coefficient has the chance, 0 to 1, to change by up to the size,
  // the higher harmonics change less
  mutate ({ harmonics, chance, size }) {
    const change = (scale) => size * (2 * Math.random() - 1) / scale

    if (Math.random() < chance) this.a0 += change(1)

    for (let i = 0; i < harmonics; i++) {
      if (Math.random() < chance) this.a[i] += change((i + 1) ** 2)
      if (Math.random() < chance) this.b[i] += change((i + 1) ** 2)
    }
  }

  // every coefficient of the child is from one of the parents
  childWith (partner, harmonics) {
    const child = new Curve()
    const pick = (mine, theirs) => Math.random() < 0.5 ? mine : theirs

    child.a0 = pick(this.a0, partner.a0)

    for (let i = 0; i < harmonics; i++) {
      child.a[i] = pick(this.a[i], partner.a[i])
      child.b[i] = pick(this.b[i], partner.b[i])
    }

    return child
  }
}

// the pairs of parents by their places among the best, the best is 0;
// every pair has as many children
const PAIRS = [[2, 0], [4, 0], [3, 1], [5, 1]]
const CHILDREN = 5

const POPULATION = PAIRS.length * CHILDREN

// the coefficients are zeros at first
const flatCurves = () => Array.from({ length: POPULATION }, () => new Curve())

// the settings are { harmonics, chance, size }, see above
function nextGeneration (curves, points, settings) {
  const { harmonics } = settings

  const best = curves
    .map(curve => ({ curve, error: curve.errorOn(points, harmonics) }))
    .sort((one, other) => one.error - other.error)
    .map(({ curve }) => curve)

  const children = []
  for (let i = 0; i < CHILDREN; i++) {
    for (const [one, other] of PAIRS) {
      children.push(best[one].childWith(best[other], harmonics))
    }
  }

  for (const child of children) child.mutate(settings)

  return children
}

export { MAX_HARMONICS, flatCurves, nextGeneration }
