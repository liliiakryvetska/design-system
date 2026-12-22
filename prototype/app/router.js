const routes = []
let draw = () => {}
let leave = null
let own = false

const closeDialogs = () => document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close())

export const route = (pattern, render) => {
  const names = []
  const expression = pattern.replace(/:(\w+)/g, (_, name) => {
    names.push(name)
    return '([^/]+)'
  })
  routes.push({ expression: new RegExp(`^${expression}$`), names, render })
}

export const path = () => decodeURIComponent(location.hash.slice(1).split('?')[0]) || '/sign-in'

export const match = () => {
  for (const { expression, names, render } of routes) {
    const found = path().match(expression)
    if (found) return { render, params: Object.fromEntries(names.map((name, index) => [name, found[index + 1]])) }
  }
  return null
}

export const onLeave = (action) => {
  leave = action
}

export const refresh = () => draw()

export const go = (target) => {
  if (path() === target) return refresh()
  closeDialogs()
  own = true
  location.hash = target
}

export const start = (render) => {
  draw = render
  let previous = path()
  addEventListener('hashchange', () => {
    if (!own) closeDialogs()
    own = false
    if (previous !== path()) {
      const action = leave
      leave = null
      action?.()
      scrollTo(0, 0)
    }
    previous = path()
    draw()
  })
  draw()
}
