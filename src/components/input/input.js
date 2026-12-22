import { h, icon as svg, uniqueId } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'

export const inputTypes = ['default', 'currency', 'textarea', 'tags']
export const inputSizes = ['large', 'middle', 'small']
export const helperTypes = ['default', 'error', 'warning', 'success']

const helperIcons = {
  default: 'information-circle',
  error: 'exclamation-circle',
  warning: 'exclamation-triangle',
  success: 'check-circle'
}

export const createLabel = ({ text = 'Label text', leftIcon, rightIcon, optional = false, htmlFor } = {}) =>
  h(
    'label',
    'ss-input__label',
    { for: htmlFor },
    leftIcon && svg(leftIcon, 'ss-input__label-icon'),
    h('span', '', {}, text),
    optional && h('span', 'ss-input__optional', {}, 'Optional'),
    rightIcon && svg(rightIcon, 'ss-input__label-icon')
  )

export const createHelperText = ({ text = 'Helper text', type = 'default', icon = true, id } = {}) =>
  h(
    'p',
    `ss-helper ss-helper--${type}`,
    { id },
    icon && svg(helperIcons[type], 'ss-helper__icon'),
    h('span', '', {}, text)
  )

export const createTextField = ({
  type = 'default',
  size = 'large',
  value = '',
  placeholder = type === 'currency' ? '0.00' : 'Search',
  disabled = false,
  error = false,
  prefix = '$',
  suffix = 'USD',
  leftIcon,
  rightIcon,
  badge,
  button,
  tags = [],
  onTagsChange,
  ...attributes
} = {}) => {
  const control = h(type === 'textarea' ? 'textarea' : 'input', 'ss-field__control', {
    type: type === 'textarea' ? undefined : 'text',
    rows: type === 'textarea' ? 3 : undefined,
    inputmode: type === 'currency' ? 'decimal' : undefined,
    placeholder,
    disabled,
    'aria-invalid': error ? 'true' : undefined,
    ...attributes
  })
  control.value = value

  const field = h('div', `ss-field ss-field--${type === 'tags' ? 'middle' : size}`, {})
  if (type === 'textarea') field.classList.add('ss-field--multiline')
  if (leftIcon) field.append(svg(leftIcon, 'ss-field__icon'))
  if (type === 'currency') field.append(h('span', 'ss-field__addon', { 'aria-hidden': 'true' }, prefix))
  if (badge) field.append(createBadge({ label: badge, style: 'outlined' }))
  field.append(control)
  if (type === 'currency') field.append(h('span', 'ss-field__addon', {}, suffix))
  if (type === 'textarea') field.append(svg('resize-handle', 'ss-field__resize'))
  if (button) field.append(button)
  if (rightIcon) field.append(svg(rightIcon, 'ss-field__icon'))

  if (type === 'tags') {
    field.classList.add('ss-field--tags')
    let current = []
    const changed = () => onTagsChange?.([...current])
    const add = (label) => {
      const tag = createBadge({
        label,
        style: 'outlined',
        onRemove: (node) => {
          if (control.disabled) return
          current = current.filter((item) => item !== label)
          node.remove()
          control.focus()
          changed()
        }
      })
      tag.querySelector('button').disabled = disabled
      current.push(label)
      control.before(tag)
    }
    tags.forEach(add)
    control.addEventListener('keydown', (event) => {
      const label = control.value.trim()
      if (event.key === 'Enter' && label) {
        event.preventDefault()
        if (!current.includes(label)) add(label)
        control.value = ''
        changed()
      } else if (event.key === 'Backspace' && !control.value && current.length) {
        current.pop()
        control.previousElementSibling.remove()
        changed()
      }
    })
  }

  field.addEventListener('mousedown', (event) => {
    if (event.target.closest('button, input, textarea')) return
    event.preventDefault()
    control.focus()
  })
  return field
}

export const createInput = ({ label = 'Label text', optional = false, labelIcon, helper, helperType = 'default', id = uniqueId('ss-input'), ...field } = {}) => {
  const helperId = `${id}-helper`
  return h(
    'div',
    'ss-input',
    {},
    label && createLabel({ text: label, optional, rightIcon: labelIcon, htmlFor: id }),
    createTextField({
      ...field,
      error: field.error || helperType === 'error',
      id,
      'aria-label': label ? undefined : field['aria-label'] ?? field.placeholder,
      'aria-describedby': helper ? helperId : undefined
    }),
    helper && createHelperText({ text: helper, type: helperType, id: helperId })
  )
}
