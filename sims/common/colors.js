// the colors of the site, from common.css, for the canvases; module scripts run
// after the styles are loaded
const style = window.getComputedStyle(document.documentElement)
const read = (name) => style.getPropertyValue(name).trim()

const withOpacity = (color) => (opacity = 1) => `rgba(${color}, ${opacity})`

const textColor = withOpacity(read('--text'))
const lineColor = withOpacity(read('--line'))
const darkColor = withOpacity(read('--dark')) // the page behind all

const BRIGHT = `rgb(${read('--bright')})` // what stands out in the text
const CANVAS = read('--canvas')
const PANEL = read('--panel') // the buttons and the sliders
const PANEL_BRIGHT = read('--panel-bright') // what is lighter on them

export { BRIGHT, CANVAS, PANEL, PANEL_BRIGHT, darkColor, lineColor, textColor }
