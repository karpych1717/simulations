// grab(event) is called on pointerdown: it returns the drag, an object with
// move(event) and, if needed, drop(event), or undefined when there is
// nothing to drag. Pointer capture keeps the events coming when the pointer
// leaves the canvas, and their offsetX/offsetY stay relative to the canvas
function makeDraggable (cvs, grab) {
  let drag

  cvs.addEventListener('pointerdown', (event) => {
    drag = grab(event)
    if (drag !== undefined) cvs.setPointerCapture(event.pointerId)
  })

  cvs.addEventListener('pointermove', (event) => drag?.move(event))

  const release = (event) => {
    drag?.drop?.(event)
    drag = undefined
  }
  cvs.addEventListener('pointerup', release)
  cvs.addEventListener('pointercancel', release)
}

export { makeDraggable }
