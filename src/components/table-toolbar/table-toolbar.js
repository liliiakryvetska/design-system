import { h } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createTextField } from '../input/input.js'

export const createFilterButton = (filter) =>
  createButton({ type: 'gray', importance: 'outlined', size: 'sm', rightIcon: filter.leftIcon ? undefined : 'chevron-down', ...filter })

export const createTableToolbar = ({ title, search = true, searchLabel = 'Search', filters = [], onSearch } = {}) =>
  h(
    'div',
    'ss-table-toolbar',
    {},
    title && h('h2', 'ss-table-toolbar__title', {}, title),
    h(
      'div',
      'ss-table-toolbar__controls',
      {},
      search &&
        createTextField({
          type: 'default',
          size: 'middle',
          leftIcon: 'magnifying-glass',
          placeholder: searchLabel,
          'aria-label': searchLabel,
          oninput: (event) => onSearch?.(event.target.value)
        }),
      ...filters.map((filter) => (filter instanceof Node ? filter : createFilterButton(filter)))
    )
  )

export const createAppliedFilters = ({ filters = [], onChange } = {}) => {
  let current = [...filters]
  const change = (next) => {
    current = next
    bar.hidden = current.length === 0
    onChange?.([...current])
  }
  const clear = createButton({ label: 'Clear all', type: 'gray', importance: 'text', size: 'sm', leftIcon: 'x-mark' })
  const list = h(
    'div',
    'ss-applied-filters__list',
    {},
    ...filters.map((label) =>
      createBadge({
        label,
        style: 'outlined',
        onRemove: (node) => {
          node.remove()
          change(current.filter((item) => item !== label))
        }
      })
    )
  )
  const bar = h('div', 'ss-applied-filters', { role: 'group', 'aria-label': 'Applied filters' }, list, clear)
  clear.addEventListener('click', () => {
    list.replaceChildren()
    change([])
  })
  return bar
}
