import { h, icon as svg } from '../../utils/dom.js'
import { arrowTarget, setRoving } from '../../utils/roving.js'
import { createBadge } from '../badge/badge.js'

export const createSegment = ({ label = 'Button text', icon, badge, selected = false, disabled = false, value = label } = {}) =>
  h(
    'button',
    'ss-segments__item',
    { type: 'button', role: 'radio', 'aria-checked': String(selected), disabled, 'data-value': value },
    icon && svg(icon, 'ss-segments__icon'),
    h('span', '', {}, label),
    badge !== undefined && createBadge({ label: badge, number: true })
  )

export const createSegmentButtons = ({ items = [], label = 'View', onChange } = {}) => {
  const buttons = items.map(createSegment)
  const select = (button) => {
    if (button.getAttribute('aria-checked') === 'true') return
    buttons.forEach((item) => item.setAttribute('aria-checked', String(item === button)))
    setRoving(buttons, button)
    onChange?.(button.dataset.value)
  }
  const group = h('div', 'ss-segments', { role: 'radiogroup', 'aria-label': label }, ...buttons)

  setRoving(buttons, buttons.find((button) => button.getAttribute('aria-checked') === 'true' && !button.disabled) ?? buttons.find((button) => !button.disabled))
  buttons.forEach((button) => button.addEventListener('click', () => select(button)))
  group.addEventListener('keydown', (event) => {
    const target = arrowTarget(event, buttons)
    if (!target) return
    event.preventDefault()
    target.focus()
    select(target)
  })
  return group
}
