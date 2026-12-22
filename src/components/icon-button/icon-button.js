import { h, icon as svg } from '../../utils/dom.js'
import { setButtonLoading } from '../button/button.js'

export const createIconButton = ({
  icon = 'plus',
  label,
  type = 'primary',
  importance = 'filled',
  size = 'base',
  disabled = false,
  loading = false,
  onclick
} = {}) => {
  if (!label) throw new Error('Icon button needs a label for screen readers')
  if (type === 'gray' && importance === 'filled') throw new Error('Gray icon button has no filled version')

  const button = h(
    'button',
    `ss-button ss-icon-button ss-button--${type} ss-button--${importance} ss-button--${size}`,
    { type: 'button', 'aria-label': label, title: label, disabled, onclick },
    svg(icon, 'ss-button__icon ss-button__icon--start')
  )
  if (loading) setButtonLoading(button, true)
  return button
}
