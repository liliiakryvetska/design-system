import { path } from './router.js'

const registry = []

export const states = (pattern, list) => registry.push({ expression: new RegExp(`^${pattern}$`), list })

export const currentStates = () => {
  const found = registry.find(({ expression }) => expression.test(path()))
  return found ? found.list(path().match(found.expression)) : []
}
