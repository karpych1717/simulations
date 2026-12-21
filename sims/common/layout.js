// a simulation with the controls right of the scene has a copy of them under
// it, turned: what goes from top to bottom there goes from left to right
// here. Both copies are drawn always, and the canvases are cut to the scene
// with the copy that suits the screen: right of it on a landscape screen,
// under it on a portrait one; the other copy is outside, neither seen
// nor touched. The 2 px border of a canvas takes the pointer too, so the gap
// from the scene to the controls is at least 3 px more than the margin of
// the canvas around the scene: then the other copy is 1 px beyond the border.
//
// landscape and portrait are [width, height] of the canvases; a resized
// canvas is cleared, redraw() draws again what is not drawn every frame;
// around is the margins of the boxes around the canvases
function fitToScreen ({ canvases, landscape, portrait, around = 0, redraw }) {
  const isPortrait = window.matchMedia('(orientation: portrait)')

  function fit () {
    const [width, height] = isPortrait.matches ? portrait : landscape

    for (const cvs of canvases) {
      cvs.width = width
      cvs.height = height
    }

    // a phone fits the page width from the viewport tag to its screen,
    // so the tag follows the canvas: with its 15 px margins and 2 px
    // borders and the 5% body margins on both sides, rounded up to 5 px
    const pageWidth = Math.ceil((width + 34 + around) / 0.9 / 5) * 5
    document.querySelector("meta[name='viewport']").content = `width=${pageWidth}`

    redraw?.()
  }

  isPortrait.addEventListener('change', fit)
  fit()
}

export { fitToScreen }
