import { matrix, setState, width } from '../../../.storybook/catalog.js'
import { createTab, createTabs } from './tabs.js'

export default { title: 'Components/Tabs' }

export const Playground = {
  render: () =>
    createTabs({
      label: 'Applications',
      items: [{ label: 'Active', badge: 12, selected: true }, { label: 'Pending', badge: 3 }, { label: 'Archived', badge: 48 }]
    })
}
export const AllStates = {
  render: () =>
    matrix({
      columns: ['off', 'on'],
      rows: ['default', 'hovered', 'pressed', 'focused', 'disabled'],
      cell: (state, column) =>
        setState(
          createTab({ badge: 1, selected: column === 'on', disabled: state === 'disabled' }),
          ['hovered', 'pressed', 'focused'].includes(state) ? state : undefined
        )
    })
}
export const NarrowScreen = {
  render: () =>
    width(
      320,
      createTabs({
        items: ['Overview', 'Documents', 'Inspections', 'Payments', 'History'].map((label, index) => ({ label, selected: !index }))
      })
    )
}
