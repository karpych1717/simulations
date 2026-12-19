import { setLensSource } from './lens.js'
import { setNoiseSource } from './noise.js'
import { run } from './engine.js'

const nebulaPic = new Image()
const noisePic = new Image()
nebulaPic.src = './img/orion_nebula_pixalated.png'
noisePic.src = './img/noise.png'

nebulaPic.onload = () => setLensSource(nebulaPic)
noisePic.onload = () => setNoiseSource(noisePic)

run()
