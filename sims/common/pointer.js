// grab(event) is called on pointerdown. It returns the drag, { move(event),
// drop() }, drop is optional, or undefined when there is nothing to drag.
// While one pointer drags, the others, as a second finger, do nothing.
// Returns a function that drops what is dragged now
function makeDraggable (cvs, grab) {
  let drag
  let pointer

  const isOther = ({ pointerId }) => drag !== undefined && pointerId !== pointer

  cvs.addEventListener('pointerdown', (event) => {
    if (isOther(event)) return

    drag = grab(event)
    pointer = event.pointerId
    // the events go on outside the canvas, by its coordinates
    if (drag !== undefined) cvs.setPointerCapture(pointer)
  })

  cvs.addEventListener('pointermove', (event) => {
    if (!isOther(event)) drag?.move(event)
  })

  const letGo = () => {
    drag?.drop?.()
    drag = undefined
  }

  const release = (event) => {
    if (!isOther(event)) letGo()
  }
  cvs.addEventListener('pointerup', release)
  cvs.addEventListener('pointercancel', release)

  return letGo
}

export { makeDraggable }
