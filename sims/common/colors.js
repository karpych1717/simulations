// the colors of the site from the shared home.css, so the canvases use them
// too; module scripts run after the styles are loaded
const style = getComputedStyle(document.documentElement)
const read = (name) => style.getPropertyValue(name).trim()

const withOpacity = (color) => (opacity = 1) => `rgba(${color}, ${opacity})`

// of the text, of the lines and of the page behind all
const textColor = withOpacity(read('--text'))
const lineColor = withOpacity(read('--line'))
const darkColor = withOpacity(read('--dark'))

// of what stands out in the text, and of a canvas
const BRIGHT = read('--bright')
const CANVAS = read('--canvas')

export { BRIGHT, CANVAS, darkColor, lineColor, textColor }
