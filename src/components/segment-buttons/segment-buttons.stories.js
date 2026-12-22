import { matrix, setState } from '../../../.storybook/catalog.js'
import { createSegment, createSegmentButtons } from './segment-buttons.js'

export default { title: 'Components/Segment buttons' }

export const Playground = {
  render: () =>
    createSegmentButtons({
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
          createSegment({ badge: 1, icon: 'plus', selected: column === 'on', disabled: state === 'disabled' }),
          ['hovered', 'pressed', 'focused'].includes(state) ? state : undefined
        )
    })
}
