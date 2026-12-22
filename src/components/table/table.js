import { h, icon as svg } from '../../utils/dom.js'
import { createAvatar } from '../avatar/avatar.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createCheckboxInput } from '../checkbox/checkbox.js'
import { createIconButton } from '../icon-button/icon-button.js'
import { createTextField } from '../input/input.js'
import { createInfoIcon } from '../tooltip/tooltip.js'

export const cellTypes = ['default', 'user', 'badge', 'checkbox', 'input', 'expandable', 'progress', 'actions', 'empty']

const cellText = (text) => text && h('span', 'ss-cell__text', {}, text)

export const createProgress = ({ value = 0, label = 'Progress' } = {}) =>
  h(
    'span',
    'ss-progress',
    {
      role: 'progressbar',
      'aria-label': label,
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': value,
      style: `--progress: ${value}%`
    },
    value > 0 && h('span', 'ss-progress__line')
  )

const cellContent = {
  default: ({ text, icon }) => [icon && svg(icon, 'ss-cell__icon'), cellText(text)],
  user: ({ text, avatar }) => [createAvatar({ name: text, ...avatar, size: 24 }), cellText(text)],
  badge: ({ badge }) => [createBadge(typeof badge === 'string' ? { label: badge } : badge)],
  checkbox: ({ text, checked, label = text ?? 'Select row', onChange }) => [
    createCheckboxInput({ checked, 'aria-label': label, onchange: (event) => onChange?.(event.target.checked) }),
    cellText(text)
  ],
  input: ({ label, field }) => [createTextField({ size: 'small', 'aria-label': label, ...field })],
  expandable: ({ text, badge, expanded = false, onToggle }) => {
    const button = createIconButton({
      icon: 'chevron-right',
      label: 'Show details',
      type: 'gray',
      importance: 'text',
      size: 'xs',
      onclick: () => {
        const open = button.getAttribute('aria-expanded') !== 'true'
        button.setAttribute('aria-expanded', String(open))
        onToggle?.(open)
      }
    })
    button.setAttribute('aria-expanded', String(expanded))
    return [button, badge && createBadge({ label: badge }), cellText(text)]
  },
  progress: ({ value }) => [createProgress({ value }), cellText(`${value}%`)],
  actions: ({ actions = [], nodes = [] }) => [
    ...actions.map((action) => createIconButton({ type: 'gray', importance: 'text', size: 'xs', ...action })),
    ...nodes
  ],
  empty: () => [h('span', 'ss-cell__empty', { role: 'img', 'aria-label': 'No value' })]
}

export const createCell = ({ type = 'default', ...options } = {}) =>
  h('div', `ss-cell ss-cell--${type}`, {}, ...cellContent[type](options))

export const createHeaderCell = ({ label = 'Label', sort, info, expand, onSort, onExpand } = {}) => {
  const action = onSort ?? onExpand
  const cell = h(
    action ? 'button' : 'div',
    'ss-header-cell',
    { type: action ? 'button' : undefined, onclick: action },
    expand && svg(expand === 'expanded' ? 'chevron-collapse' : 'chevron-up-down', 'ss-header-cell__icon'),
    label && h('span', 'ss-header-cell__label', {}, label),
    sort && svg(sort === 'ascending' ? 'arrow-long-up' : 'arrow-long-down', 'ss-header-cell__icon')
  )
  if (info && !action) cell.append(createInfoIcon({ text: info, placement: 'bottom' }))
  return cell
}

const pagesToShow = (page, pages) => {
  const shown = [1, 2, 3, page - 1, page, page + 1, pages - 2, pages - 1, pages]
  return [...new Set(shown)].filter((number) => number >= 1 && number <= pages).sort((a, b) => a - b)
}

export const createPagination = ({ page = 1, perPage = 10, total = 0, pages = Math.ceil(total / perPage), noun = 'results', compact = false, onChange } = {}) => {
  const go = (number) => () => onChange?.(number)
  const step = (icon, label, number) =>
    createIconButton({
      icon,
      label,
      type: 'gray',
      importance: 'outlined',
      size: 'xs',
      disabled: number < 1 || number > pages,
      onclick: go(number)
    })
  const shown = pagesToShow(page, pages)
  const buttons = shown.flatMap((number, index) => {
    const current = number === page
    const button = createButton({
      label: String(number),
      type: current ? 'primary' : 'gray',
      importance: current ? 'filled' : 'outlined',
      size: 'xs'
    })
    button.setAttribute('aria-label', `Page ${number}`)
    if (current) button.setAttribute('aria-current', 'page')
    button.addEventListener('click', go(number))
    const gap = index > 0 && number - shown[index - 1] > 1
    return [gap && h('span', 'ss-pagination__gap', {}, '…'), button]
  })
  const strong = (value) => h('strong', '', {}, String(value))

  if (compact)
    return h('div', 'ss-pagination ss-pagination--compact', {}, h('p', 'ss-pagination__range', {}, `Showing ${total} of ${total} ${noun}`))

  return h(
    'nav',
    'ss-pagination',
    { 'aria-label': 'Pages' },
    h(
      'p',
      'ss-pagination__range',
      {},
      'Showing ',
      strong(total ? (page - 1) * perPage + 1 : 0),
      ' to ',
      strong(Math.min(page * perPage, total)),
      ' of ',
      strong(total),
      ` ${noun}`
    ),
    h(
      'div',
      'ss-pagination__pages',
      {},
      step('chevron-left', 'Previous page', page - 1),
      ...buttons,
      step('chevron-right', 'Next page', page + 1)
    )
  )
}

export const createHeaderRow = (columns) =>
  h(
    'tr',
    'ss-table__header-row',
    {},
    ...columns.map(({ width, ...column }) =>
      h(
        'th',
        '',
        { scope: 'col', 'aria-sort': column.sort ?? (column.onSort ? 'none' : undefined), style: width && `width: ${width}` },
        createHeaderCell(column)
      )
    )
  )

export const createRow = ({ cells = [], selected = false, onOpen } = {}) =>
  h(
    'tr',
    `ss-table__row${onOpen ? ' ss-table__row--clickable' : ''}`,
    {
      'aria-selected': selected ? 'true' : undefined,
      tabindex: onOpen ? 0 : undefined,
      onclick: onOpen && ((event) => !event.target.closest('button, a, input, .ss-dropdown') && onOpen()),
      onkeydown: onOpen && ((event) => event.key === 'Enter' && event.target === event.currentTarget && onOpen())
    },
    ...cells.map((cell) => h('td', '', {}, createCell(typeof cell === 'string' ? { text: cell } : cell)))
  )

export const createTable = ({ caption = 'Table', columns = [], rows = [], pagination, minWidth } = {}) =>
  h(
    'div',
    'ss-table',
    {},
    h(
      'div',
      'ss-table__scroll ss-scroll',
      {},
      h(
        'table',
        'ss-table__grid',
        { style: minWidth && `min-width: ${minWidth}px` },
        h('caption', 'ss-table__caption', {}, caption),
        h('thead', '', {}, createHeaderRow(columns)),
        h('tbody', '', {}, ...rows.map(createRow))
      )
    ),
    pagination && createPagination(pagination)
  )
