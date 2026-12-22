import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createButton } from '../../src/components/button/button.js'
import { createDatePicker } from '../../src/components/date-picker/date-picker.js'
import { attachDropdown, createActionItem, createDropdown } from '../../src/components/dropdown/dropdown.js'
import { createAppliedFilters, createFilterButton, createTableToolbar } from '../../src/components/table-toolbar/table-toolbar.js'
import { createTable } from '../../src/components/table/table.js'
import { h } from '../../src/utils/dom.js'
import { tableSkeleton } from './skeleton.js'
import { state, save } from './store.js'
import { stack } from './ui.js'

const today = new Date(2026, 10, 21)
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const iso = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
const short = (value) => {
  const [, month, day] = value.split('-').map(Number)
  return `${months[month - 1]} ${day}`
}
const toDate = (value) => (value ? new Date(`${value}T00:00:00`) : undefined)
const rangeText = ({ from, to }) => (from === to ? short(from) : `${short(from)} to ${short(to)}`)

const highlight = (root, query) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  nodes.forEach((node) => {
    const index = node.data.toLowerCase().indexOf(query.toLowerCase())
    if (index < 0 || node.parentElement.closest('.ss-avatar, .ss-dropdown')) return
    const match = node.splitText(index)
    match.splitText(query.length)
    match.replaceWith(h('mark', '', {}, match.data))
  })
}

export const viewOf = (name) => {
  state.view[name] ??= { query: '', chosen: {}, range: null, page: 1 }
  return state.view[name]
}

export const dataTable = ({ name, title, searchLabel, filters = [], date, items, search, columns, row, noun, perPage = 10, minWidth, empty, tall = false, gap = 4, render }) => {
  const view = viewOf(name)
  const body = h('div', 'pt-stack pt-gap-4')
  const applied = h('div')
  const buttons = new Map()
  let timer

  const chosen = (key) => view.chosen[key] ?? []
  const names = () => [...filters.flatMap(({ key }) => chosen(key)), ...(view.range ? [`${date.label}: ${rangeText(view.range)}`] : [])]

  const found = () =>
    items().filter(
      (item) =>
        search(item).toLowerCase().includes(view.query.trim().toLowerCase()) &&
        filters.every(({ key, value }) => !chosen(key).length || chosen(key).includes(value(item))) &&
        (!view.range || (date.value(item) >= view.range.from && date.value(item) <= view.range.to))
    )

  const clear = () => {
    Object.assign(view, { query: '', chosen: {}, range: null, page: 1 })
    draw()
  }

  const nothing = () => {
    const query = view.query.trim()
    const filtered = names()
    const own = empty?.({ query, filtered, clear })
    const node =
      own ??
      createEmptyState({
        title: `No ${noun} match`,
        description: `Nothing found${query ? ` for ${query}` : ''}${
          filtered.length ? ` with the ${filtered.join(', ')} ${filtered.length === 1 ? 'filter' : 'filters'}` : ''
        }. Try another search or remove some filters.`,
        actions: [createButton({ label: 'Clear all filters', leftIcon: 'x-mark', size: 'sm', onclick: clear })]
      })
    return h('div', `pt-empty${tall && !filtered.length ? ' pt-empty--tall' : ''}`, {}, node)
  }

  const show = () => {
    if (state.loading) return body.replaceChildren(tableSkeleton())
    const list = found()
    const filtered = view.query.trim() || names().length
    if (!list.length) return body.replaceChildren(nothing())
    const pages = Math.ceil(list.length / perPage)
    view.page = Math.min(view.page, pages)
    const pagination =
      pages > 1 || filtered
        ? {
            page: view.page,
            perPage,
            total: list.length,
            noun: list.length === 1 ? noun.replace(/s$/, '') : noun,
            compact: pages === 1,
            onChange: (page) => {
              view.page = page
              save()
              wait()
            }
          }
        : undefined
    const table = render ? render(list.slice((view.page - 1) * perPage, view.page * perPage), pages > 1 ? pagination : undefined) : createTable({
      caption: title,
      columns,
      minWidth,
      rows: list.slice((view.page - 1) * perPage, view.page * perPage).map(row),
      pagination
    })
    if (view.query.trim()) highlight(table.querySelector('tbody') ?? table, view.query.trim())
    body.replaceChildren(table)
  }

  const wait = () => {
    clearTimeout(timer)
    body.replaceChildren(tableSkeleton())
    timer = setTimeout(show, 250)
  }

  const labels = () => {
    filters.forEach(({ key, label }) => {
      buttons.get(key).querySelector('.ss-button__label').textContent = chosen(key).length ? `${label} (${chosen(key).length})` : label
    })
    if (date) buttons.get('date').querySelector('.ss-button__label').textContent = view.range ? `${date.label}: ${rangeText(view.range)}` : date.label
    const list = names()
    applied.replaceChildren(
      ...(list.length
        ? [
            createAppliedFilters({
              filters: list,
              onChange: (left) => {
                filters.forEach(({ key }) => {
                  view.chosen[key] = chosen(key).filter((value) => left.includes(value))
                })
                if (!left.some((value) => value.startsWith(`${date?.label}:`))) view.range = null
                view.page = 1
                draw()
                wait()
              }
            })
          ]
        : [])
    )
    applied.hidden = !list.length
  }

  const change = () => {
    view.page = 1
    save()
    labels()
    wait()
  }

  const filterControl = ({ key, label, options }) => {
    const button = createFilterButton({ label })
    buttons.set(key, button)
    const items = (typeof options === 'function' ? options() : options).map((option) =>
      createActionItem({
        label: option,
        icon: null,
        checkbox: true,
        checked: chosen(key).includes(option),
        onSelect: () => {
          view.chosen[key] = chosen(key).includes(option) ? chosen(key).filter((value) => value !== option) : [...chosen(key), option]
          change()
        }
      })
    )
    return attachDropdown(button, createDropdown({ label, items }), { align: 'end' })
  }

  const dateControl = () => {
    const button = createFilterButton({ label: date.label, leftIcon: 'calendar-days' })
    buttons.set('date', button)
    return attachDropdown(
      button,
      createDatePicker({
        range: true,
        today,
        quickDates: true,
        start: toDate(view.range?.from),
        end: toDate(view.range?.to),
        onChange: ({ start, end }) => {
          view.range = { from: iso(start), to: iso(end ?? start) }
          change()
        }
      }),
      { align: 'end' }
    )
  }

  const top = h('div', 'pt-stack pt-gap-1')
  const draw = () => {
    buttons.clear()
    const toolbar = createTableToolbar({
      title,
      searchLabel,
      search: Boolean(searchLabel),
      filters: [...filters.map(filterControl), ...(date ? [dateControl()] : [])],
      onSearch: (value) => {
        view.query = value
        view.page = 1
        save()
        wait()
      }
    })
    const input = toolbar.querySelector('input')
    if (input) input.value = view.query
    top.replaceChildren(toolbar, applied)
    save()
    labels()
    show()
  }
  draw()
  const node = stack(gap, top, body)
  node.classList.add('pt-data-table')
  return node
}
