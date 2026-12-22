import { h, uniqueId } from '../../utils/dom.js'
import { createAlertIcon } from '../alert/alert.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

export const modalSizes = [600, 800]

const closeButton = (onClose) =>
  createIconButton({ icon: 'x-mark', label: 'Close', type: 'gray', importance: 'text', size: 'base', onclick: onClose })

export const createModalHeader = ({ title = 'Title', description, severity, closable = true, onClose, titleId, descriptionId } = {}) => {
  const heading = h('h2', 'ss-modal__title', { id: titleId }, title)
  const text = description && h('p', 'ss-modal__description', { id: descriptionId }, description)
  if (!severity) return h('header', 'ss-modal__header', {}, heading, text, closable && closeButton(onClose))
  return h(
    'header',
    'ss-modal__header ss-modal__header--confirmation',
    {},
    createAlertIcon({ severity, large: true }),
    h('div', 'ss-modal__text', {}, heading, text),
    closable && closeButton(onClose)
  )
}

export const createModalFooter = ({ left = [], right = [] } = {}) =>
  h(
    'footer',
    'ss-modal__footer',
    {},
    left.length > 0 && h('div', 'ss-modal__actions', {}, ...left),
    h('div', 'ss-modal__actions ss-modal__actions--right', {}, ...right)
  )

export const createSectionTitle = ({ title = 'Section title', divider = true } = {}) =>
  h('h3', `ss-section-title${divider ? ' ss-section-title--divider' : ''}`, {}, title)

const createDialog = ({ className, title, description, severity, content, left, right, role, closable }) => {
  const id = uniqueId('ss-modal')
  const dialog = h(
    'dialog',
    `ss-modal ${className}`,
    { role, 'aria-labelledby': `${id}-title`, 'aria-describedby': description ? `${id}-text` : undefined },
    createModalHeader({
      title,
      description,
      severity,
      closable,
      titleId: `${id}-title`,
      descriptionId: `${id}-text`,
      onClose: () => dialog.close('cancel')
    }),
    content && h('div', 'ss-modal__content ss-scroll', {}, ...[content].flat()),
    (left?.length || right?.length) && createModalFooter({ left, right })
  )
  if (closable === false) dialog.addEventListener('cancel', (event) => event.preventDefault())
  return dialog
}

export const createModal = ({ size = 600, ...options } = {}) => createDialog({ ...options, className: `ss-modal--${size}` })

export const createDrawer = ({ content = [], ...options } = {}) => createDialog({ ...options, content, className: 'ss-drawer' })

export const createConfirmation = ({
  title = 'You’re going to...',
  description = 'Description',
  destructive = false,
  cancelLabel = 'Cancel',
  cancelType = 'primary',
  confirmLabel = 'Confirm',
  onConfirm
} = {}) => {
  const cancel = createButton({ label: cancelLabel, type: cancelType, importance: 'outlined', size: 'l' })
  const confirm = createButton({ label: confirmLabel, type: destructive ? 'destructive' : 'primary', size: 'l' })
  const dialog = createDialog({
    className: 'ss-modal--600',
    role: 'alertdialog',
    title,
    description,
    severity: destructive ? 'error' : 'info',
    right: [cancel, confirm]
  })
  cancel.addEventListener('click', () => dialog.close('cancel'))
  confirm.addEventListener('click', () => {
    dialog.close('confirm')
    onConfirm?.()
  })
  return dialog
}

export const openModal = (dialog) => {
  if (!dialog.isConnected) document.body.append(dialog)
  dialog.addEventListener('close', () => dialog.remove(), { once: true })
  dialog.showModal()
  return dialog
}
