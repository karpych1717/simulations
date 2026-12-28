// the page font from the shared home.css, so the canvases use it too;
// module scripts run after the styles are loaded
const PAGE_FONT = getComputedStyle(document.documentElement).fontFamily

const font = (size) => `${size}px ${PAGE_FONT}`

export { font }
