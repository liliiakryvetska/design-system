import { list, matrix, setState, width } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createEmptyState } from '../empty-state/empty-state.js'
import { cellTypes, createCell, createHeaderCell, createPagination, createProgress, createTable } from './table.js'

const people = ['Jake Miller', 'Ana Torres', 'Tom Greaver', 'Olivia Reed', 'Sam Ortiz', 'Mia Chen']
const permits = Array.from({ length: 35 }, (_, index) => ({
  id: `BLD-${2041 + index}`,
  owner: people[(index * 5) % people.length],
  status: ['In review', 'Issued', 'Returned'][index % 3],
  progress: [25, 100, 50][index % 3]
}))
const themes = { 'In review': 'yellow', Issued: 'green', Returned: 'red' }
const samples = {
  default: { text: 'Miami, Florida', icon: 'map-pin' },
  user: { text: 'Jake Miller' },
  badge: { badge: { label: 'Issued', theme: 'green' } },
  checkbox: { text: 'Site plan' },
  input: { label: 'Note', field: { placeholder: 'Add a note' } },
  expandable: { text: 'Harbor Tower', badge: '3 permits' },
  progress: { value: 25 },
  actions: {
    actions: [
      { icon: 'pencil', label: 'Edit' },
      { icon: 'trash', label: 'Delete' }
    ]
  },
  empty: {}
}

export default { title: 'Components/Table' }

export const Playground = {
  render: () => {
    const state = { page: 1, sort: 'ascending', selected: new Set(['BLD-2042']) }
    const box = h('div')
    const update = (change) => {
      Object.assign(state, change)
      const sorted = [...permits].sort((a, b) => a.id.localeCompare(b.id) * (state.sort === 'ascending' ? 1 : -1))
      const toggle = (id) => (checked) => {
        state.selected[checked ? 'add' : 'delete'](id)
        update()
      }
      box.replaceChildren(
        createTable({
          caption: 'Permits',
          minWidth: 900,
          columns: [
            {
              label: 'Permit',
              sort: state.sort,
              onSort: () => update({ sort: state.sort === 'ascending' ? 'descending' : 'ascending' })
            },
            { label: 'Owner' },
            { label: 'Status', info: 'Set by the reviewer' },
            { label: 'Progress' },
            { label: '' }
          ],
          rows: sorted.slice((state.page - 1) * 10, state.page * 10).map((permit) => ({
            selected: state.selected.has(permit.id),
            cells: [
              { type: 'checkbox', text: permit.id, checked: state.selected.has(permit.id), onChange: toggle(permit.id) },
              { type: 'user', text: permit.owner },
              { type: 'badge', badge: { label: permit.status, theme: themes[permit.status] } },
              { type: 'progress', value: permit.progress },
              { type: 'actions', ...samples.actions }
            ]
          })),
          pagination: { page: state.page, total: permits.length, onChange: (page) => update({ page }) }
        })
      )
    }
    update()
    return box
  }
}
export const Cells = {
  render: () => list(Object.fromEntries(cellTypes.map((type) => [type, width(300, createCell({ type, ...samples[type] }))])))
}
export const HeaderCells = {
  render: () =>
    matrix({
      columns: ['header cell'],
      rows: ['default', 'hovered', 'pressed', 'focused', 'ascending', 'descending', 'expand all', 'collapse all', 'info'],
      cell: (state) =>
        width(
          240,
          setState(
            createHeaderCell({
              sort: ['ascending', 'descending'].includes(state) ? state : undefined,
              expand: { 'expand all': 'collapsed', 'collapse all': 'expanded' }[state],
              info: state === 'info' ? 'Set by the reviewer' : undefined
            }),
            ['hovered', 'pressed', 'focused'].includes(state) ? state : undefined
          )
        )
    })
}
export const Progress = {
  render: () => list(Object.fromEntries([0, 25, 50, 75, 100].map((value) => [`${value}%`, width(200, createProgress({ value }))])))
}
export const Pagination = {
  render: () =>
    list({
      'first page': createPagination({ page: 1, total: 100 }),
      'middle page': createPagination({ page: 5, total: 100 }),
      'last page': createPagination({ page: 10, total: 100 }),
      'few pages': createPagination({ page: 2, total: 35 })
    })
}
export const Empty = {
  render: () =>
    h(
      'div',
      'catalog-stack',
      {},
      createTable({ caption: 'Permits', columns: [{ label: 'Permit' }, { label: 'Owner' }, { label: 'Status' }] }),
      createEmptyState({ description: 'When you submit a permit application, it will show up here with its status.' })
    )
}
export const LongText = {
  render: () =>
    width(
      600,
      createTable({
        caption: 'Permits',
        columns: [{ label: 'Permit with a very long column name' }, { label: 'Owner' }, { label: 'Address' }],
        rows: [
          {
            cells: [
              'Replacement of impact resistant windows',
              { type: 'user', text: 'Alexandria Montgomery-Fitzgerald' },
              { text: '1450 Brickell Avenue, Suite 1900', icon: 'map-pin' }
            ]
          }
        ]
      })
    )
}
