import { h } from './dom.js'

export const createChoice = (control, { label, help, badge, className = '' }) => {
  if (!label) return control
  const text = h('span', 'ss-choice__label', {}, label)
  const classes = `ss-choice ${className}${help ? ' ss-choice--help' : ''}`.replace(/\s+/g, ' ').trim()
  if (!help) return h('label', classes, {}, control, text, badge)
  return h(
    'label',
    classes,
    {},
    control,
    h(
      'span',
      'ss-choice__content',
      {},
      h('span', 'ss-choice__title', {}, text, badge),
      h('span', 'ss-choice__help', {}, help)
    )
  )
}
