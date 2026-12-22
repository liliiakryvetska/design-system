import { matrix, setState, width } from '../../../.storybook/catalog.js'
import { createBreadcrumb, createBreadcrumbs } from './breadcrumbs.js'

const items = [{ label: 'Projects' }, { label: 'Materials' }, { label: 'Certificate' }]

export default { title: 'Components/Breadcrumbs' }

export const Playground = { render: () => createBreadcrumbs({ items }) }
export const States = {
  render: () =>
    matrix({
      columns: ['item'],
      rows: ['default', 'hovered', 'pressed', 'focused', 'current'],
      cell: (state) =>
        setState(createBreadcrumb({ current: state === 'current' }), state === 'current' ? undefined : state)
    })
}
export const NarrowScreen = {
  render: () =>
    width(280, createBreadcrumbs({ items: [...items.slice(0, 2), { label: 'Harbor Tower' }, { label: 'Impact windows certificate' }] }))
}
