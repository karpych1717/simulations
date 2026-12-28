import { picturesLoaded } from './images.js'

// while a simulation loads, a cat turns over its canvases, by the styles
// alone (see .loading in home.css). It does not begin to fade before this
// time, ms; with the 750 ms of the fading it is there for a second at least
const SOLID_TIME = 250

// when the pictures are loaded and the time is over, the simulation starts,
// and the cat fades over it
async function fadeCat () {
  const boxes = [...document.querySelectorAll('.loading')]
  const [turning] = boxes.flatMap(box => box.getAnimations({ subtree: true }))
  const left = SOLID_TIME - (turning?.currentTime ?? 0)

  await Promise.all([
    picturesLoaded(),
    new Promise(resolve => setTimeout(resolve, left))
  ])

  for (const box of boxes) {
    box.classList.add('fading')
    box.addEventListener('transitionend', () => {
      box.classList.remove('loading', 'fading')
    }, { once: true })
  }
}

export { fadeCat }
