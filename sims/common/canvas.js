// sizes a page canvas and gets its 2d context
function setupCanvas (id, width, height, options) {
  const cvs = document.getElementById(id)
  cvs.width = width
  cvs.height = height

  return { cvs, ctx: cvs.getContext('2d', options) }
}

export { setupCanvas }
