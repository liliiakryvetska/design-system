import { h, icon as svg } from '../../utils/dom.js'

export const badgeThemes = ['gray', 'red', 'yellow', 'green', 'blue', 'pink']
export const badgeStyles = ['transparent', 'outlined']

export const createBadge = ({ label = 'Badge', theme = 'gray', style = 'transparent', number = false, icon, onRemove } = {}) => {
  const badge = h(
    'span',
    `ss-badge ss-badge--${theme} ss-badge--${style}${number ? ' ss-badge--number' : ''}`,
    {},
    icon && svg(icon, 'ss-badge__icon'),
    h('span', 'ss-badge__label', {}, String(label)),
    onRemove &&
      h(
        'button',
        'ss-badge__remove',
        { type: 'button', 'aria-label': `Remove ${label}`, onclick: () => onRemove(badge) },
        svg('solid/x-mark', 'ss-badge__icon')
      )
  )
  return badge
}
