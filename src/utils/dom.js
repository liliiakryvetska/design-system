import icons from '../icons/data.js'

export const h = (tag, className = '', attributes = {}, ...children) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  Object.entries(attributes).forEach(([name, value]) => {
    if (value === undefined || value === null || value === false) return
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value)
    else node.setAttribute(name, value === true ? '' : value)
  })
  node.append(...children.flat().filter((child) => child !== undefined && child !== null && child !== false))
  return node
}

export const iconPath = (name) => (name.includes('/') ? name : `outline/${name}`)

export const icon = (name, className = '') => {
  const markup = icons[iconPath(name)]
  if (!markup) throw new Error(`Unknown icon: ${name}`)
  const template = document.createElement('template')
  template.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${markup}</svg>`
  const node = template.content.firstElementChild
  if (className) node.setAttribute('class', className)
  return node
}

let counter = 0
export const uniqueId = (prefix) => `${prefix}-${++counter}`
