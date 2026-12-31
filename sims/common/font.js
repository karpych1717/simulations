// the font of the pages, from common.css, for the canvases; module scripts run
// after the styles are loaded
const PAGE_FONT = window.getComputedStyle(document.documentElement).fontFamily

const font = (size) => `${size}px ${PAGE_FONT}`

export { font }
