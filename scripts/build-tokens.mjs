import { readFileSync, writeFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../tokens/${name}.json`, import.meta.url), 'utf8'))

const flatten = (group, path = []) =>
  Object.entries(group).flatMap(([key, value]) =>
    '$value' in value ? [{ path: [...path, key], ...value }] : flatten(value, [...path, key])
  )

const primitives = flatten(read('primitives'))
const dimensions = flatten(read('dimensions'))
const light = flatten(read('semantic.light'))
const dark = flatten(read('semantic.dark'))
const components = flatten(read('components'))
const textStyles = flatten(read('text-styles'))
const effects = flatten(read('effects'))

const names = new Map()
const register = (tokens, prefix) =>
  tokens.forEach((token) => names.set(token.path.join('.'), `--ss-${prefix}${token.path.join('-')}`))

register(primitives, 'color-')
register(dimensions, '')
register(light, '')
register(components, '')

const reference = (value) => {
  const key = value.slice(1, -1)
  if (!names.has(key)) throw new Error(`Unknown token: ${key}`)
  return `var(${names.get(key)})`
}
const isReference = (value) => typeof value === 'string' && value.startsWith('{')

const color = (value) => {
  if (typeof value === 'object') return `color-mix(in srgb, ${reference(value.color)} ${value.alpha}%, transparent)`
  return isReference(value) ? reference(value) : value
}

const dimension = ({ $type, $value, path }) => {
  if ($type === 'fontFamily') return `'IBM Plex Sans Variable', '${$value}', system-ui, sans-serif`
  if (path[0] === 'opacity') return String($value / 100)
  if ($type !== 'dimension') return String($value)
  if (path[0] === 'font') return `${$value / 16}rem`
  return $value === 0 ? '0' : `${$value}px`
}

const shadowLayer = (layer, withSpread) =>
  [
    layer.inset ? 'inset' : '',
    ...[layer.x, layer.y, layer.blur, ...(withSpread ? [layer.spread] : [])].map((n) => (n === 0 ? '0' : `${n}px`)),
    color(layer.color)
  ]
    .filter(Boolean)
    .join(' ')

const effect = ({ path, $value }) => {
  const layers = [...$value].reverse()
  if (path[0] === 'drop-shadow') return layers.map((layer) => `drop-shadow(${shadowLayer(layer, false)})`).join(' ')
  return layers.map((layer) => shadowLayer(layer, path[0] !== 'text-shadow')).join(', ')
}

const line = (token, value) => `  ${names.get(token.path.join('.'))}: ${value};`
const block = (selector, lines) => `${selector} {\n${lines.join('\n')}\n}\n`

const css = [
  block(':root', [
    ...primitives.map((token) => line(token, color(token.$value))),
    ...dimensions.map((token) => line(token, dimension(token)))
  ]),
  block(':root,\n[data-theme="light"]', ['  color-scheme: light;', ...light.map((token) => line(token, color(token.$value)))]),
  block('[data-theme="dark"]', ['  color-scheme: dark;', ...dark.map((token) => line(token, color(token.$value)))]),
  block(':root,\n[data-theme]', [
    ...components.map((token) => line(token, color(token.$value))),
    ...effects.map((token) => `  --ss-${token.path.join('-')}: ${effect(token)};`)
  ])
].join('\n')

const typography = textStyles
  .map(({ path, $value }) =>
    block(`.ss-${path.join('-')}`, [
      `  font-family: ${reference($value.fontFamily)};`,
      `  font-size: ${reference($value.fontSize)};`,
      `  font-weight: ${reference($value.fontWeight)};`,
      `  line-height: ${$value.lineHeight / 16}rem;`,
      ...($value.textCase === 'none' ? [] : [`  text-transform: ${$value.textCase};`])
    ])
  )
  .join('\n')

writeFileSync(new URL('../src/styles/tokens.css', import.meta.url), css)
writeFileSync(new URL('../src/styles/typography.css', import.meta.url), typography)

const total = primitives.length + dimensions.length + light.length + components.length
console.log(`${total} variables, ${textStyles.length} text styles, ${effects.length} effects`)
