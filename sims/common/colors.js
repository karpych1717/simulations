// the colors of the site from the shared home.css, so the canvases use them
// too; module scripts run after the styles are loaded
const style = getComputedStyle(document.documentElement)
const read = (name) => style.getPropertyValue(name).trim()

const withOpacity = (color) => (opacity = 1) => `rgba(${color}, ${opacity})`

// of the text, of the lines and of the page behind all
const textColor = withOpacity(read('--text'))
const lineColor = withOpacity(read('--line'))
const darkColor = withOpacity(read('--dark'))

// of what stands out in the text, of a canvas, of the panels on it, as the
// buttons and the sliders, and of what is lighter on them
const BRIGHT = `rgb(${read('--bright')})`
const CANVAS = read('--canvas')
const PANEL = read('--panel')
const PANEL_BRIGHT = read('--panel-bright')

export { BRIGHT, CANVAS, PANEL, PANEL_BRIGHT, darkColor, lineColor, textColor }
