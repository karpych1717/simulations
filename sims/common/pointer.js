// grab(event) is called on pointerdown: it returns the drag, an object with
// move(event) and, if needed, drop(event), or undefined when there is
// nothing to drag. Pointer capture keeps the events coming when the pointer
// leaves the canvas, and their offsetX/offsetY stay relative to the canvas.
// While one pointer drags, the others, as a second finger, do nothing
function makeDraggable (cvs, grab) {
  let drag
  let pointer

  const isOther = ({ pointerId }) => drag !== undefined && pointerId !== pointer

  cvs.addEventListener('pointerdown', (event) => {
    if (isOther(event)) return

    drag = grab(event)
    pointer = event.pointerId
    if (drag !== undefined) cvs.setPointerCapture(pointer)
  })

  cvs.addEventListener('pointermove', (event) => {
    if (!isOther(event)) drag?.move(event)
  })

  const release = (event) => {
    if (isOther(event)) return

    drag?.drop?.(event)
    drag = undefined
  }
  cvs.addEventListener('pointerup', release)
  cvs.addEventListener('pointercancel', release)
}

export { makeDraggable }
