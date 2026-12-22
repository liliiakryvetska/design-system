import { h, icon as svg } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

export const alertSeverities = ['error', 'warning', 'info', 'success']

const icons = {
  error: 'solid/exclamation-circle',
  warning: 'solid/exclamation-triangle',
  info: 'solid/information-circle',
  success: 'solid/check-circle'
}

export const createAlertIcon = ({ severity = 'info', large = false } = {}) =>
  h('span', `ss-alert-icon${large ? ' ss-alert-icon--large' : ''}`, { 'data-severity': severity }, svg(icons[severity]))

export const createAlert = ({ severity = 'info', title, description, action, onAction, closable = true, onClose } = {}) => {
  const button = action && createButton({ type: 'gray', importance: 'text', size: 'xs', ...(typeof action === 'string' ? { label: action } : action) })
  if (button) button.addEventListener('click', () => onAction?.())

  const alert = h(
    'div',
    'ss-alert',
    { role: severity === 'error' ? 'alert' : 'status', 'data-severity': severity },
    createAlertIcon({ severity }),
    h(
      'div',
      'ss-alert__text',
      {},
      title && h('p', 'ss-alert__title', {}, title),
      description && h('p', 'ss-alert__description', {}, description)
    ),
    (button || closable) &&
      h(
        'div',
        'ss-alert__actions',
        {},
        button,
        closable &&
          createIconButton({
            icon: 'x-mark',
            label: 'Close',
            type: 'gray',
            importance: 'text',
            size: 'sm',
            onclick: () => {
              alert.remove()
              onClose?.()
            }
          })
      )
  )
  return alert
}

export const createToastRegion = (...toasts) =>
  h('div', 'ss-toast-region', { role: 'region', 'aria-label': 'Notifications' }, ...toasts)

export const showToast = ({ duration = 5000, ...options } = {}) => {
  let region = document.querySelector('body > .ss-toast-region')
  if (!region) {
    region = createToastRegion()
    document.body.append(region)
  }
  const toast = createAlert(options)
  region.append(toast)
  if (options.severity === 'error') return toast

  let timer
  const start = () => {
    timer = setTimeout(() => toast.remove(), duration)
  }
  const stop = () => clearTimeout(timer)
  toast.addEventListener('mouseenter', stop)
  toast.addEventListener('mouseleave', start)
  toast.addEventListener('focusin', stop)
  toast.addEventListener('focusout', start)
  start()
  return toast
}
