const loading = []

// a clear pixel, in place of a picture that does not load: that one cannot
// be drawn, and the simulation would stop
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function loadImage (src) {
  const image = new window.Image()
  image.src = src

  loading.push(image.decode().catch(() => {
    image.src = EMPTY
    return image.decode()
  }))
  return image
}

// all that were asked for
const picturesLoaded = () => Promise.all(loading)

export { loadImage, picturesLoaded }
