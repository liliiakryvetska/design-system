import { matrix, setState } from '../../../.storybook/catalog.js'
import { createDatePicker, createDay, dayStates } from './date-picker.js'

const today = new Date(2026, 10, 5)

export default {
  title: 'Components/Date picker',
  render: (args) => createDatePicker({ ...args, today, value: new Date(2026, 10, 12) }),
  args: { quickDates: false }
}

export const Playground = {}
export const Range = {
  render: () => createDatePicker({ range: true, today, start: new Date(2026, 10, 11), end: new Date(2026, 10, 24) })
}
export const QuickDates = { args: { quickDates: true } }
export const DisabledDays = {
  render: () => createDatePicker({ today, value: new Date(2026, 10, 12), isDisabled: (date) => date < today || date.getDay() === 0 })
}
export const DayStates = {
  render: () =>
    matrix({
      columns: ['day'],
      rows: ['default', 'hovered', 'pressed', 'focused', ...dayStates],
      cell: (state) => {
        const extra = dayStates.includes(state)
        return setState(
          createDay({ states: extra && state !== 'disabled' ? [state] : [], disabled: state === 'disabled' }),
          extra ? undefined : state
        )
      }
    })
}
