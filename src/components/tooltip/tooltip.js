import { h, uniqueId } from '../../utils/dom.js'
import { createIconButton } from '../icon-button/icon-button.js'

export const tooltipPlacements = ['top', 'bottom', 'left', 'right']

export const createTooltip = ({ text = 'Tooltip text', placement = 'top', align = 'start' } = {}) =>
  h('span', `ss-tooltip ss-tooltip--${placement}${align === 'end' ? ' ss-tooltip--end' : ''}`, { role: 'tooltip', id: uniqueId('ss-tooltip') }, text)

export const attachTooltip = (trigger, options) => {
  const tooltip = createTooltip(options)
  trigger.setAttribute('aria-describedby', tooltip.id)
  trigger.removeAttribute('title')
  const anchor = h('span', 'ss-tooltip-anchor', {}, trigger, tooltip)
  anchor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') anchor.dataset.dismissed = ''
  })
  anchor.addEventListener('mouseleave', () => delete anchor.dataset.dismissed)
  anchor.addEventListener('focusout', () => delete anchor.dataset.dismissed)
  return anchor
}

export const createInfoIcon = ({ text = 'Tooltip text', placement = 'top', label = 'More information' } = {}) => {
  const anchor = attachTooltip(
    createIconButton({ icon: 'information-circle', label, type: 'gray', importance: 'text', size: 'sm' }),
    { text, placement }
  )
  anchor.classList.add('ss-info-icon')
  return anchor
}
