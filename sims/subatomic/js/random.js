// one of the list, each as often; a string is a list of its letters
const randomOf = (list) => list[Math.floor(Math.random() * list.length)]

// one of the options [weight, ...] as often as its weight
function pickWeighted (options) {
  let left = Math.random() * options.reduce((sum, [weight]) => sum + weight, 0)

  return options.find(([weight]) => (left -= weight) < 0) ?? options.at(-1)
}

const randomBetween = (from, to) => from + Math.random() * (to - from)

const randomAngle = () => randomBetween(0, 2 * Math.PI)

export { pickWeighted, randomAngle, randomBetween, randomOf }
