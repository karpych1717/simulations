import { isInside } from '../../common/geometry.js'
import { loadImage } from '../../common/images.js'
import { field } from './field.js'

const pictures = {
  negativeSmall: loadImage('./img/negative_small.png'),
  negativeBig: loadImage('./img/negative_big.png'),
  positiveSmall: loadImage('./img/positive_small.png'),
  positiveBig: loadImage('./img/positive_big.png')
}

const KINDS = [
  { r: 20, charge: -1, mobile: false },
  { r: 20, charge: 1, mobile: false },
  { r: 10, charge: -1, mobile: true },
  { r: 10, charge: 1, mobile: true }
]

class ChargedBall {
  constructor (x, y, { r, charge, mobile }) {
    this.x = x
    this.y = y
    this.r = r

    this.vx = 0
    this.vy = 0

    this.fx = 0
    this.fy = 0

    this.charge = charge
    this.mobile = mobile

    const sign = charge > 0 ? 'positive' : 'negative'
    this.picture = pictures[sign + (mobile ? 'Small' : 'Big')]
  }

  inField () {
    return isInside(field, this.x, this.y)
  }

  drawIt (ctx) {
    ctx.drawImage(this.picture, Math.floor(this.x) - this.r, Math.floor(this.y) - this.r)
  }
}

export { ChargedBall, KINDS }
