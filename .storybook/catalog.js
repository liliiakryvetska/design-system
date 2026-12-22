import { h } from '../src/utils/dom.js'

export const matrix = ({ title, columns, rows, cell }) => {
  const table = h('table', 'catalog-matrix')
  if (title) table.createCaption().textContent = title
  table.createTHead().insertRow().append(h('th'), ...columns.map((name) => h('th', '', {}, name)))
  const body = table.createTBody()
  rows.forEach((name) => {
    const row = body.insertRow()
    row.append(h('th', '', {}, name))
    columns.forEach((column) => {
      const content = cell(name, column)
      row.insertCell().append(content ?? '')
    })
  })
  return h('div', 'catalog-scroll', {}, table)
}

export const stack = (...children) => h('div', 'catalog-stack', {}, ...children)

export const width = (size, ...children) =>
  h('div', 'catalog-width', { style: `max-width: ${size}px` }, ...children)

export const list = (items) =>
  h(
    'div',
    'catalog-stack',
    {},
    ...Object.entries(items).map(([name, content]) =>
      h('section', 'catalog-item', {}, h('p', 'catalog-label', {}, name), content)
    )
  )

export const setState = (node, state) => {
  if (state && state !== 'default') node.dataset.state = state
  return node
}
