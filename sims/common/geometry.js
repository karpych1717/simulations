const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// a rectangle is its top left corner, x and y, its width and height, as for
// fillRect; the point is on it or on its edge
const isInside = ({ x, y, width, height }, pointX, pointY) =>
  pointX >= x && pointX <= x + width && pointY >= y && pointY <= y + height

export { clamp, isInside }
