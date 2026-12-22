import { matrix, setState, stack, width } from '../../../.storybook/catalog.js'
import { createRadio, createRadioInput } from './radio.js'

const states = ['default', 'hovered', 'focused', 'disabled', 'error']
const options = (state) => ({ disabled: state === 'disabled', error: state === 'error', 'aria-label': 'Example' })
const forced = (state) => (['hovered', 'focused'].includes(state) ? state : undefined)

export default {
  title: 'Components/Radio',
  render: (args) => width(344, createRadio(args)),
  args: { label: 'Email notifications', help: 'Get notified when someone comments on a permit.', checked: true, disabled: false }
}

export const Playground = {}
export const AllStates = {
  render: () =>
    stack(
      matrix({
        columns: ['off', 'on'],
        rows: states,
        cell: (state, column) =>
          setState(createRadioInput({ ...options(state), checked: column === 'on' }), forced(state))
      }),
      matrix({
        title: 'With text',
        columns: ['off', 'on'],
        rows: states,
        cell: (state, column) =>
          createRadio({ ...options(state), 'aria-label': undefined, checked: column === 'on', label: 'Title', 'data-state': forced(state) })
      })
    )
}
export const LongText = {
  render: () =>
    width(
      280,
      createRadio({
        label: 'Send every update about this permit application to the whole project team',
        help: 'The team gets one email for each comment, uploaded drawing and change of status until the permit is issued.'
      })
    )
}
