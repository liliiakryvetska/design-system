import { matrix, setState, width } from '../../../.storybook/catalog.js'
import { createButton } from '../button/button.js'
import { createTextField } from '../input/input.js'
import {
  attachDropdown,
  createActionItem,
  createDropdown,
  createDropdownTitle,
  createMenuItem
} from './dropdown.js'

const forced = (state) => (['hovered', 'pressed', 'focused'].includes(state) ? state : undefined)

const items = () => [
  createDropdownTitle('Permit'),
  createActionItem({ label: 'Open', icon: 'arrow-top-right-on-square' }),
  createActionItem({ label: 'Duplicate', icon: 'document-duplicate' }),
  createActionItem({ label: 'Archive', icon: 'archive-box', disabled: true }),
  createActionItem({ label: 'Delete', icon: 'trash', type: 'destructive' })
]

export default { title: 'Components/Dropdown' }

export const FromButton = {
  render: () =>
    attachDropdown(
      createButton({ label: 'Actions', type: 'gray', importance: 'outlined', size: 'sm', rightIcon: 'chevron-down' }),
      createDropdown({ items: items(), label: 'Actions' })
    )
}
export const FromInput = {
  render: () =>
    width(
      320,
      attachDropdown(
        createTextField({ placeholder: 'Choose a status', rightIcon: 'chevron-down', readonly: true, 'aria-label': 'Status' }),
        createDropdown({
          usage: 'inputs',
          label: 'Status',
          items: ['Submitted', 'In review', 'Issued'].map((label) =>
            createActionItem({ label, icon: null, selected: label === 'In review' })
          )
        })
      )
    )
}
export const Panels = {
  render: () =>
    matrix({
      columns: ['buttons', 'inputs'],
      rows: ['panel'],
      cell: (row, usage) => createDropdown({ usage, items: items() })
    })
}
export const ActionItem = {
  render: () =>
    matrix({
      columns: ['default', 'destructive'],
      rows: ['default', 'hovered', 'pressed', 'focused', 'disabled', 'selected'],
      cell: (state, type) =>
        type === 'destructive' && state === 'selected'
          ? undefined
          : width(
              240,
              setState(
                createActionItem({ type, disabled: state === 'disabled', selected: state === 'selected' }),
                forced(state)
              )
            )
    })
}
export const ActionItemParts = {
  render: () =>
    createDropdown({
      items: [
        createActionItem({ label: 'With badge', badge: 'New' }),
        createActionItem({ label: 'With submenu', arrow: true }),
        createActionItem({ label: 'With checkbox', icon: null, checkbox: true, checked: true }),
        createActionItem({ label: 'A very long command name that does not fit in the panel' })
      ]
    })
}
export const MenuItem = {
  render: () =>
    matrix({
      columns: ['menu item'],
      rows: ['default', 'hovered', 'pressed', 'focused', 'disabled'],
      cell: (state) =>
        width(
          280,
          setState(
            createMenuItem({
              title: 'Jake Miller',
              subtitle: 'Harbor Build',
              avatar: { name: 'Jake Miller' },
              badge: 'Owner',
              disabled: state === 'disabled'
            }),
            forced(state)
          )
        )
    })
}
