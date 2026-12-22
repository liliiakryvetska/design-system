import { icon } from '../../icons/icons.js'

export const buttonTypes = ['primary', 'destructive', 'green', 'gray']
export const buttonImportances = ['filled', 'outlined', 'text']
export const buttonSizes = ['xs', 'sm', 'base', 'l', 'xl']

const blockClick = (event) => {
  event.preventDefault()
  event.stopImmediatePropagation()
}

const svg = (name, className) => {
  const template = document.createElement('template')
  template.innerHTML = icon(name, className)
  return template.content.firstElementChild
}

export const setButtonLoading = (button, loading) => {
  if (loading === (button.getAttribute('aria-busy') === 'true')) return

  if (loading) {
    button.setAttribute('aria-busy', 'true')
    button.setAttribute('aria-disabled', 'true')
    button.prepend(svg('loading', 'ss-button__icon ss-button__spinner'))
    button.addEventListener('click', blockClick, true)
  } else {
    button.removeAttribute('aria-busy')
    button.removeAttribute('aria-disabled')
    button.querySelector('.ss-button__spinner')?.remove()
    button.removeEventListener('click', blockClick, true)
  }
}

export const createButton = ({
  label = 'Button text',
  type = 'primary',
  importance = 'filled',
  size = 'base',
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false
} = {}) => {
  if (type === 'gray' && importance === 'filled') throw new Error('Gray button has no filled version')

  const button = document.createElement('button')
  button.type = 'button'
  button.className = `ss-button ss-button--${type} ss-button--${importance} ss-button--${size}`
  button.disabled = disabled

  const text = document.createElement('span')
  text.className = 'ss-button__label'
  text.textContent = label

  if (leftIcon) button.append(svg(leftIcon, 'ss-button__icon ss-button__icon--start'))
  button.append(text)
  if (rightIcon) button.append(svg(rightIcon, 'ss-button__icon ss-button__icon--end'))
  if (loading) setButtonLoading(button, true)

  return button
}
