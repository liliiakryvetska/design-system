import { h, icon as svg, uniqueId } from '../../utils/dom.js'
import { createAvatar } from '../avatar/avatar.js'
import { createBadge } from '../badge/badge.js'
import { createCheckboxInput } from '../checkbox/checkbox.js'

export const dropdownUsages = ['buttons', 'inputs']

export const createDropdownTitle = (text = 'Events') => h('p', 'ss-dropdown__title', { role: 'presentation' }, text)

export const createActionItem = ({
  label = 'Action item',
  icon = 'plus',
  type = 'default',
  badge,
  checkbox = false,
  checked = false,
  selected = false,
  arrow = false,
  disabled = false,
  onSelect
} = {}) => {
  const box = checkbox && createCheckboxInput({ checked, disabled, tabindex: -1, 'aria-hidden': 'true', inert: true })
  const item = h(
    'button',
    `ss-dropdown__item ss-dropdown__item--${type}${checkbox ? ' ss-dropdown__item--checkbox' : ''}`,
    {
      type: 'button',
      role: checkbox ? 'menuitemcheckbox' : selected ? 'menuitemradio' : 'menuitem',
      'aria-checked': checkbox ? String(checked) : selected ? 'true' : undefined,
      disabled
    },
    icon && svg(icon, 'ss-dropdown__icon'),
    box,
    h('span', 'ss-dropdown__content', {}, h('span', 'ss-dropdown__text', {}, label), badge && createBadge({ label: badge })),
    selected && svg('check', 'ss-dropdown__icon ss-dropdown__icon--check'),
    arrow && svg('chevron-right', 'ss-dropdown__icon')
  )
  item.addEventListener('click', () => {
    if (checkbox) {
      box.checked = !box.checked
      item.setAttribute('aria-checked', String(box.checked))
    }
    onSelect?.(item)
  })
  return item
}

export const createMenuItem = ({
  title = 'Account settings',
  subtitle,
  avatar,
  icon,
  badge,
  disabled = false,
  onSelect
} = {}) =>
  h(
    'button',
    'ss-dropdown__item ss-dropdown__item--menu',
    { type: 'button', role: 'menuitem', disabled, onclick: () => onSelect?.() },
    avatar && createAvatar({ ...avatar, size: 36 }),
    icon && svg(icon, 'ss-dropdown__icon'),
    h(
      'span',
      'ss-dropdown__content',
      {},
      h('span', 'ss-dropdown__heading', {}, h('span', 'ss-dropdown__text', {}, title), badge && createBadge({ label: badge })),
      subtitle && h('span', 'ss-dropdown__subtitle', {}, subtitle)
    )
  )

export const createDropdown = ({ usage = 'buttons', items = [], label } = {}) => {
  const menu = h(
    'div',
    `ss-dropdown ss-dropdown--${usage}`,
    { role: 'menu', id: uniqueId('ss-dropdown'), 'aria-label': label },
    ...items
  )
  menu.addEventListener('keydown', (event) => {
    const enabled = [...menu.querySelectorAll('.ss-dropdown__item:not(:disabled)')]
    const index = enabled.indexOf(document.activeElement)
    const target = {
      ArrowDown: enabled[(index + 1) % enabled.length],
      ArrowUp: enabled[(index - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled.at(-1)
    }[event.key]
    if (!target) return
    event.preventDefault()
    target.focus()
  })
  return menu
}

export const attachDropdown = (trigger, menu, { align = 'start', floating = false } = {}) => {
  const inputs = menu.classList.contains('ss-dropdown--inputs')
  menu.id ||= uniqueId('ss-dropdown')
  const anchor = h(
    'div',
    `ss-dropdown-anchor${inputs ? ' ss-dropdown-anchor--inputs' : ''}${align === 'end' ? ' ss-dropdown-anchor--end' : ''}`,
    {},
    trigger,
    menu
  )
  const control = trigger.matches('button') ? trigger : trigger.querySelector('input, button') ?? trigger
  const outside = (event) => {
    if (!anchor.contains(event.target)) toggle(false)
  }
  const close = () => toggle(false)
  const place = () => {
    const box = trigger.getBoundingClientRect()
    const below = box.bottom + menu.offsetHeight + 8 <= innerHeight
    menu.style.position = 'fixed'
    menu.style.left = `${align === 'end' ? box.right - menu.offsetWidth : box.left}px`
    menu.style.top = `${below ? box.bottom + 4 : box.top - menu.offsetHeight - 4}px`
  }
  const toggle = (open) => {
    menu.hidden = !open
    if (floating) {
      if (open) place()
      window[open ? 'addEventListener' : 'removeEventListener']('scroll', close, true)
    }
    control.setAttribute('aria-expanded', String(open))
    document[open ? 'addEventListener' : 'removeEventListener']('mousedown', outside)
  }

  if (control.matches('input')) control.setAttribute('role', 'combobox')
  control.setAttribute('aria-haspopup', menu.getAttribute('role') === 'menu' ? 'menu' : 'dialog')
  control.setAttribute('aria-controls', menu.id)
  toggle(false)

  trigger.addEventListener('click', () => toggle(menu.hidden))
  anchor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      toggle(false)
      control.focus()
    }
    if (event.key === 'ArrowDown' && event.target === control) {
      event.preventDefault()
      toggle(true)
      menu.querySelector('.ss-dropdown__item:not(:disabled)')?.focus()
    }
  })
  anchor.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !anchor.contains(event.relatedTarget)) toggle(false)
  })
  menu.addEventListener('click', (event) => {
    const item = event.target.closest('.ss-dropdown__item')
    if (item && !item.classList.contains('ss-dropdown__item--checkbox')) {
      toggle(false)
      control.focus()
    }
  })
  return anchor
}
