import { list, stack, width } from '../../../.storybook/catalog.js'
import { attachDropdown, createActionItem, createDropdown } from '../dropdown/dropdown.js'
import { createAppliedFilters, createFilterButton, createTableToolbar } from './table-toolbar.js'

const filter = (label, options) =>
  attachDropdown(
    createFilterButton({ label }),
    createDropdown({ label, items: options.map((option) => createActionItem({ label: option, icon: null, checkbox: true })) })
  )
const filters = () => [
  { label: 'Date', leftIcon: 'calendar-days' },
  filter('Type', ['Drawing', 'Test report', 'Mill certificate']),
  filter('Status', ['In progress', 'Ready to submit', 'Certified'])
]
const applied = ['EN 10025-2', 'Emily Carter', 'Tom Greaver', 'Last 30 days']

export default { title: 'Components/Table toolbar' }

export const Toolbar = { render: () => createTableToolbar({ title: 'Table title', filters: filters() }) }
export const AppliedFilters = {
  render: () => stack(createTableToolbar({ title: 'Materials', filters: filters() }), createAppliedFilters({ filters: applied }))
}
export const Narrow = {
  render: () =>
    list({
      toolbar: width(320, createTableToolbar({ title: 'Materials waiting for the certification body', filters: filters() })),
      filters: width(320, createAppliedFilters({ filters: applied }))
    })
}
