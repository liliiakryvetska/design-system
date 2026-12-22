import { list, matrix, setState, width } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createStepNumber, createStepper, stepStatuses } from './stepper.js'

const steps = ['Details', 'Documents', 'Review']

export default {
  title: 'Components/Stepper',
  argTypes: {
    current: { control: { type: 'range', min: 0, max: 3 } },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }
  },
  args: { current: 1, orientation: 'horizontal', container: false },
  render: (args) => {
    const box = h('div', 'catalog-width', { style: 'max-width: 640px' })
    const show = (current) => box.replaceChildren(createStepper({ ...args, steps, current, onSelect: show }))
    show(args.current)
    return box
  }
}

export const Playground = {}
export const AllStyles = {
  render: () =>
    list({
      horizontal: width(640, createStepper({ steps, current: 1 })),
      'horizontal container': width(640, createStepper({ steps, current: 1, container: true })),
      vertical: width(320, createStepper({ steps, current: 1, orientation: 'vertical' })),
      'vertical container': width(320, createStepper({ steps, current: 1, orientation: 'vertical', container: true }))
    })
}
export const NumberStates = {
  render: () =>
    matrix({
      columns: ['default', 'focused'],
      rows: stepStatuses,
      cell: (status, state) => setState(createStepNumber({ status }), state)
    })
}
export const LongText = {
  render: () =>
    width(
      320,
      createStepper({ steps: ['Applicant details', 'Upload of sealed drawings', 'Review'], current: 1 }),
      createStepper({
        steps: ['Applicant details', 'Upload of sealed structural drawings and the contractor licence', 'Review'],
        current: 1,
        orientation: 'vertical'
      })
    )
}
