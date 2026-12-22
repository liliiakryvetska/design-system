import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createCard } from '../card/card.js'
import { createActivity } from '../file/file.js'
import { createLogo } from '../logo/logo.js'
import { createMascot } from '../mascot/mascot.js'
import { createProgress } from '../table/table.js'

export const createDivider = ({ label } = {}) =>
  h('div', `ss-divider${label ? ' ss-divider--label' : ''}`, { role: 'separator' }, label && h('span', '', {}, label))

export const createCodeInput = ({ length = 6, value = '', error = false, label = 'Verification code', onChange, onComplete } = {}) => {
  const cells = Array.from({ length }, (_, index) =>
    h('input', 'ss-code__cell', {
      type: 'text',
      inputmode: 'numeric',
      autocomplete: index === 0 ? 'one-time-code' : 'off',
      'aria-label': `Digit ${index + 1} of ${length}`,
      'aria-invalid': error ? 'true' : undefined
    })
  )
  const changed = () => {
    const code = cells.map((cell) => cell.value).join('')
    onChange?.(code)
    if (code.length === length) onComplete?.(code)
  }
  const fill = (text, from) => {
    const digits = text.replace(/\D/g, '').slice(0, length - from)
    digits.split('').forEach((digit, index) => {
      cells[from + index].value = digit
    })
    return digits.length
  }
  fill(value, 0)

  cells.forEach((cell, index) => {
    cell.addEventListener('focus', () => cell.select())
    cell.addEventListener('input', () => {
      const text = cell.value
      cell.value = ''
      const count = fill(text, index)
      if (count) cells[Math.min(index + count, length - 1)].focus()
      changed()
    })
    cell.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !cell.value && index > 0) {
        event.preventDefault()
        cells[index - 1].value = ''
        cells[index - 1].focus()
        changed()
      }
      if (event.key === 'ArrowLeft') cells[index - 1]?.focus()
      if (event.key === 'ArrowRight') cells[index + 1]?.focus()
    })
  })
  return h('div', `ss-code${error ? ' ss-code--error' : ''}`, { role: 'group', 'aria-label': label }, ...cells)
}

export const createConnectedAccount = ({ logo = 'brand/google', title, meta, connected = false, onConnect } = {}) => {
  const connect = !connected && createButton({ label: 'Connect', type: 'gray', importance: 'outlined', size: 'sm' })
  if (connect) connect.addEventListener('click', () => onConnect?.())
  return h(
    'div',
    'ss-account',
    {},
    svg(logo, 'ss-account__logo'),
    h('div', 'ss-account__text', {}, h('p', 'ss-account__title', {}, title), h('span', 'ss-account__meta', {}, meta)),
    connected ? createBadge({ label: 'Connected', theme: 'green', icon: 'check' }) : connect
  )
}

export const createAuthVisual = ({ title, description, summary, progress = 0, note, activity = [] } = {}) => {
  const log = createCard({ content: activity.map((item) => createActivity(item)) })
  log.classList.add('ss-auth__log')
  return [
    h(
      'div',
      'ss-auth__product',
      {},
      createCard({
        title,
        description,
        content: [
          h('p', 'ss-auth__summary', {}, summary),
          createProgress({ value: progress, label: summary }),
          note && h('p', 'ss-auth__note', {}, note)
        ]
      }),
      createMascot({ type: 'success', size: 150 })
    ),
    activity.length > 0 && log
  ]
}

export const createAuthPage = ({ form = [], footer, tagline, subline, visual } = {}) =>
  h(
    'div',
    'ss-auth',
    {},
    h(
      'main',
      'ss-auth__side',
      {},
      createLogo({ height: 32 }),
      h('div', 'ss-auth__center', {}, h('div', 'ss-auth__form', {}, ...[form].flat())),
      footer && h('p', 'ss-auth__footer', {}, footer)
    ),
    visual &&
      h(
        'aside',
        'ss-auth__visual',
        {},
        h(
          'div',
          'ss-auth__tagline-block',
          {},
          h('p', 'ss-auth__tagline', {}, tagline),
          subline && h('p', 'ss-auth__subline', {}, subline)
        ),
        ...[visual].flat()
      )
  )
