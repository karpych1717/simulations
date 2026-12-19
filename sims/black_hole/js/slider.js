// vertical slider, adapted from sims/RGB/js/core.js
class Slider {
  constructor (x, y, height, min, max, step, initVal, color = 'rgb(50, 50, 200)') {
    this.clients = []
    this.clientsField = null
    this.color = color
    this.label = '' // drawn under the slider, in its color

    this.offsetX = x
    this.offsetY = y

    this.width = 30
    this.padding = 10
    this.height = height

    this.circleR = 9

    this.circleX = this.offsetX + this.padding + 5
    this.circleMinY = this.offsetY + this.padding + 5
    this.circleMaxY = this.offsetY + this.height - this.padding - 5

    this.values = []
    for (let val = min; val < max; val += step) {
      this.values.push(val)
    }
    this.values.push(max)

    this.val = initVal

    this.circleY = this.valIntoY(this.val)
  }

  setClients (arr, field) {
    this.clients = arr
    this.clientsField = field

    this.setClientsVal()
  }

  setClientsVal () {
    for (const client of this.clients) {
      client[this.clientsField] = this.val
    }
  }

  valIntoY (val) {
    const relative = (val - this.values[0]) / (this.values[this.values.length - 1] - this.values[0])

    return this.circleMaxY - Math.round(relative * (this.circleMaxY - this.circleMinY))
  }

  yIntoVal (inputY) {
    const y = Math.min(Math.max(inputY, this.circleMinY), this.circleMaxY)

    const relative = (this.circleMaxY - y) / (this.circleMaxY - this.circleMinY)
    const index = Math.round(relative * (this.values.length - 1))

    return this.values[index]
  }

  onPointer (event) {
    this.val = this.yIntoVal(event.offsetY)
    this.circleY = this.valIntoY(this.val)

    this.setClientsVal()
  }

  isUnder (event) {
    return (
      event.offsetX > this.offsetX &&
      event.offsetX < this.offsetX + this.width &&
      event.offsetY > this.offsetY &&
      event.offsetY < this.offsetY + this.height
    )
  }

  drawIt (ctx) {
    ctx.fillStyle = 'rgb(35, 45, 75)'
    ctx.fillRect(this.offsetX, this.offsetY, this.width, this.height)

    ctx.fillStyle = 'rgb(70, 85, 125)'
    ctx.beginPath()
    ctx.roundRect(
      this.offsetX + this.padding, this.offsetY + this.padding,
      10, this.height - 2 * this.padding, 5
    )
    ctx.fill()

    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.roundRect(
      this.offsetX + this.padding, this.circleY,
      10, this.circleMaxY - this.circleY + 5, 5
    )
    ctx.fill()

    ctx.beginPath()
    ctx.arc(this.circleX, this.circleY, this.circleR, 0, 2 * Math.PI)
    ctx.fill()

    if (this.label !== '') {
      ctx.save()

      ctx.font = "24px 'American Typewriter', sans-serif"
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.label, this.circleX, this.offsetY + this.height + 18)

      ctx.restore()
    }
  }
}

// dragging keeps working outside the slider thanks to pointer capture
function makeInteractive (cvs, sliders) {
  let dragged

  cvs.addEventListener('pointerdown', (event) => {
    dragged = sliders.find(slider => slider.isUnder(event))
    if (dragged === undefined) return

    cvs.setPointerCapture(event.pointerId)
    dragged.onPointer(event)
  })

  cvs.addEventListener('pointermove', (event) => dragged?.onPointer(event))

  const release = () => { dragged = undefined }
  cvs.addEventListener('pointerup', release)
  cvs.addEventListener('pointercancel', release)
}

export { Slider, makeInteractive }
