import { matrix, setState, stack, width } from '../../../.storybook/catalog.js'
import { createCheckbox, createCheckboxInput } from './checkbox.js'

const states = ['default', 'hovered', 'focused', 'disabled', 'error']
const options = (state) => ({ disabled: state === 'disabled', error: state === 'error', 'aria-label': 'Example' })
const forced = (state) => (['hovered', 'focused'].includes(state) ? state : undefined)

export default {
  title: 'Components/Checkbox',
  render: (args) => width(344, createCheckbox(args)),
  args: { label: 'Email notifications', help: 'Get notified when someone comments on a permit.', checked: true, disabled: false }
}

export const Playground = {}
export const AllStates = {
  render: () =>
    stack(
      matrix({
        columns: ['off', 'on', 'minus'],
        rows: states,
        cell: (state, column) =>
          setState(createCheckboxInput({ ...options(state), checked: column === 'on', minus: column === 'minus' }), forced(state))
      }),
      matrix({
        title: 'With text',
        columns: ['off', 'on'],
        rows: states,
        cell: (state, column) =>
          createCheckbox({ ...options(state), 'aria-label': undefined, checked: column === 'on', label: 'Title', 'data-state': forced(state) })
      })
    )
}
export const LongText = {
  render: () =>
    width(
      280,
      createCheckbox({
        label: 'Send every update about this permit application to the whole project team',
        help: 'The team gets one email for each comment, uploaded drawing and change of status until the permit is issued.'
      })
    )
}
