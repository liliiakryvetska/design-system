import primitives from '../../tokens/primitives.json'
import semantic from '../../tokens/semantic.light.json'
import dimensions from '../../tokens/dimensions.json'
import textStyles from '../../tokens/text-styles.json'
import effects from '../../tokens/effects.json'

const flatten = (group, path = []) =>
  Object.entries(group).flatMap(([key, value]) =>
    '$value' in value ? [[...path, key].join('-')] : flatten(value, [...path, key])
  )

const section = (title, items) => `<section><h2>${title}</h2><div class="catalog-grid">${items.join('')}</div></section>`

const swatches = (groups, prefix) =>
  Object.entries(groups)
    .map(([name, group]) =>
      section(
        name,
        flatten(group, [name]).map(
          (token) =>
            `<div class="catalog-swatch"><span style="background:var(--ss-${prefix}${token})"></span><code>${token}</code></div>`
        )
      )
    )
    .join('')

const bars = (name) =>
  section(
    name,
    flatten(dimensions[name], [name]).map(
      (token) =>
        `<div class="catalog-swatch"><i style="${name === 'corner-radius' ? `width:64px;height:64px;border-radius:var(--ss-${token})` : `width:var(--ss-${token});height:16px`}"></i><code>${token}</code></div>`
    )
  )

export default { title: 'Foundations', parameters: { controls: { disable: true } } }

export const SemanticColors = { render: () => swatches(semantic, '') }
export const BaseColors = { render: () => swatches(primitives, 'color-') }
export const Typography = {
  render: () =>
    flatten(textStyles)
      .map((name) => `<p class="catalog-type"><code>${name}</code><span class="ss-${name}">Permit approved</span></p>`)
      .join('')
}
export const SpacingAndRadius = {
  render: () => ['spacing', 'corner-radius', 'icon-size', 'control-height'].map(bars).join('')
}
export const Shadows = {
  render: () =>
    ['shadow', 'inset-shadow', 'ring']
      .map((name) =>
        section(
          name,
          flatten(effects[name], [name]).map(
            (token) =>
              `<div class="catalog-swatch"><b style="box-shadow:var(--ss-${token})"></b><code>${token}</code></div>`
          )
        )
      )
      .join('')
}
