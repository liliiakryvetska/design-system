import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createIconButton } from '../icon-button/icon-button.js'
import { createTextField } from '../input/input.js'

export const infoLineTypes = ['read', 'edit', 'empty']

const copyButton = (value) => {
  const button = createIconButton({
    icon: 'document-duplicate',
    label: 'Copy',
    type: 'gray',
    importance: 'text',
    size: 'xs',
    onclick: async () => {
      await navigator.clipboard.writeText(value)
      button.setAttribute('aria-label', 'Copied')
      button.title = 'Copied'
    }
  })
  return button
}

export const createInfoLine = ({
  type = 'read',
  alignment = 'horizontal',
  title = 'Title',
  icon = 'users',
  value = '',
  badge,
  copy = false,
  field = {}
} = {}) => {
  const content = {
    read: () => [badge && createBadge(typeof badge === 'string' ? { label: badge } : badge), value && h('span', 'ss-info-line__text', {}, value), copy && copyButton(value)],
    edit: () => [createTextField({ size: 'small', 'aria-label': title, value, ...field })],
    empty: () => [h('span', 'ss-info-line__empty', { role: 'img', 'aria-label': 'No value' })]
  }[type]()

  return h(
    'div',
    `ss-info-line ss-info-line--${alignment} ss-info-line--${type}`,
    {},
    h('div', 'ss-info-line__title', {}, icon && svg(icon, 'ss-info-line__icon'), h('span', '', {}, title)),
    content.some(Boolean) && h('div', 'ss-info-line__value', {}, ...content)
  )
}
