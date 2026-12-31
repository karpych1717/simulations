// a simulation with the controls right of the scene has a copy of them under
// it, turned: what goes from top to bottom there goes from left to right
// here. Both copies are drawn always, and the canvases are cut to the scene
// with the copy that suits the screen: right of it on a landscape screen,
// under it on a portrait one; the other copy is outside, neither seen
// nor touched

// the margin of the canvas around a scene in a frame, px
const PADDING = 10

// the controls are this much farther from the scene than the edge of the
// canvas: its 2 px border takes the pointer too, so the copy that is not shown
// is 1 px beyond it
const BEYOND_BORDER = 3

// from the scene to the controls
const GAP = PADDING + BEYOND_BORDER

// - landscape, portrait: [width, height] of the canvases;
// - around: the margins of the boxes around the canvases, px;
// - redraw(): draws again what is not drawn every frame, as a resized canvas is
//   cleared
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

export { BEYOND_BORDER, GAP, PADDING, fitToScreen }
