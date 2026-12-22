import { showToast } from '../../src/components/alert/alert.js'
import { createButton, setButtonLoading } from '../../src/components/button/button.js'
import { attachDropdown, createActionItem, createDropdown } from '../../src/components/dropdown/dropdown.js'
import { createInput } from '../../src/components/input/input.js'
import { createConfirmation, createDrawer, createModal, openModal } from '../../src/components/modal/modal.js'
import { h, icon } from '../../src/utils/dom.js'
import { path } from './router.js'

const layout = (direction) => (gap, ...children) => h('div', `pt-${direction} pt-gap-${gap}`, {}, ...children)

export const stack = layout('stack')
export const row = layout('row')
export const text = (style, tone, ...content) => h('p', `pt-text ss-text-${style} pt-tone-${tone}`, {}, ...content)
export const grow = (node) => {
  node.classList.add('pt-grow')
  return node
}

export const toast = (title, options = {}) => showToast({ severity: 'success', title, ...options })

export const toastWithUndo = (title, undo, options = {}) => {
  const node = toast(title, {
    ...options,
    action: 'Undo',
    onAction: () => {
      node.remove()
      undo()
    }
  })
  return node
}

export const open = (dialog) => {
  const settings = document.querySelector('.pt-menu')
  if (settings) {
    dialog.addEventListener('close', () => document.body.append(settings), { once: true })
    dialog.append(settings)
  }
  return openModal(dialog)
}

const footer = (buttons, dialog) =>
  buttons?.map((options) => {
    if (options instanceof Node) return options
    const { onclick, close = !onclick, ...rest } = options
    return createButton({ size: 'l', ...rest, onclick: (event) => (close ? dialog().close() : onclick(event.currentTarget, dialog())) })
  })

const build = (create) => ({ left, right, ...options }) => {
  let dialog
  const get = () => dialog
  dialog = create({ ...options, left: footer(left, get), right: footer(right, get) })
  return open(dialog)
}

export const modal = build(createModal)
export const drawer = build(createDrawer)
export const cancelButton = (label = 'Cancel') => ({ label, type: 'gray', importance: 'outlined' })

export const confirm = (options) => open(createConfirmation({ cancelType: 'gray', ...options }))

export const closeDialogs = () => document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close())

export const later = (delay, action) => {
  const from = path()
  return setTimeout(() => path() === from && action(), delay)
}

export const busy = (button, action, delay = 700) => {
  setButtonLoading(button, true)
  setTimeout(() => {
    setButtonLoading(button, false)
    action()
  }, delay)
}

export const moreMenu = (trigger, items, { label = 'More actions', floating = false } = {}) => {
  const menu = createDropdown({ label, items: items.filter(Boolean).map((item) => createActionItem(item)) })
  menu.classList.add('pt-actions')
  return attachDropdown(trigger, menu, { align: 'end', floating })
}

export const withMenu = (node, items, options) => {
  const trigger = node.querySelector('[aria-label="More actions"]')
  if (!trigger) return node
  const mark = document.createComment('')
  trigger.replaceWith(mark)
  mark.replaceWith(moreMenu(trigger, items, options))
  return node
}

export const uploadTimer = (onProgress, onDone) => {
  let progress = 0
  const timer = setInterval(() => {
    progress += 20
    if (progress < 100) return onProgress(progress)
    clearInterval(timer)
    onDone()
  }, 350)
  return () => clearInterval(timer)
}

export const passwordInput = (options) => {
  const show = h('button', 'pt-reveal', { type: 'button', 'aria-label': 'Show password' }, icon('eye'))
  const node = createInput({ type: 'default', placeholder: '', ...options, button: show })
  const control = node.querySelector('input')
  control.type = 'password'
  show.addEventListener('click', () => {
    const visible = control.type === 'text'
    control.type = visible ? 'password' : 'text'
    show.setAttribute('aria-label', visible ? 'Show password' : 'Hide password')
    show.replaceChildren(icon(visible ? 'eye' : 'eye-slash'))
  })
  return node
}

export const selectInput = ({ options = [], value = '', onChange, ...input }) => {
  const node = createInput({ placeholder: 'Choose', ...input, value, rightIcon: 'chevron-down', readonly: true })
  const field = node.querySelector('.ss-field')
  const control = field.querySelector('input')
  const next = field.nextSibling
  const items = () =>
    options.map((label) =>
      createActionItem({
        label,
        icon: null,
        selected: label === control.value,
        onSelect: () => {
          control.value = label
          menu.replaceChildren(...items())
          onChange?.(label)
        }
      })
    )
  const menu = createDropdown({ usage: 'inputs', label: input.label, items: items() })
  field.classList.add('pt-select')
  node.insertBefore(attachDropdown(field, menu), next)
  return node
}

export const setError = (input, message) => {
  const control = input.querySelector('input, textarea')
  input.querySelector('.ss-helper--error')?.remove()
  control.toggleAttribute('aria-invalid', false)
  if (!message) return
  control.setAttribute('aria-invalid', 'true')
  const helper = h('p', 'ss-helper ss-helper--error', {}, icon('exclamation-circle', 'ss-helper__icon'), h('span', '', {}, message))
  input.append(helper)
  control.addEventListener('input', () => setError(input, ''), { once: true })
}

export const valueOf = (input) => input.querySelector('input, textarea').value.trim()
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
