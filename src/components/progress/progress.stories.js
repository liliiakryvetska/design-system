import { list, width } from '../../../.storybook/catalog.js'
import { stepStatuses } from '../stepper/stepper.js'
import { createHistory, createNextStep, createSegmentedProgress } from './progress.js'

const step = (status, options) =>
  createNextStep({
    status,
    title: 'Upload files',
    description: 'Specs, drawings, test reports and mill certificates. AI reads them and links the evidence.',
    button: { label: 'Upload', leftIcon: 'arrow-up-tray' },
    ...options
  })

export default { title: 'Components/Progress' }

export const Segmented = {
  render: () =>
    list({
      'nothing passed': width(694, createSegmentedProgress({ passed: 0, total: 22 })),
      '18 of 22': width(694, createSegmentedProgress({ passed: 18, total: 22 })),
      'all passed': width(694, createSegmentedProgress({ passed: 22, total: 22 }))
    })
}
export const NextStep = {
  render: () => list(Object.fromEntries(stepStatuses.map((status) => [status, width(520, step(status))])))
}
export const NextStepNarrow = { render: () => width(320, step('current')) }
export const History = {
  render: () =>
    width(
      340,
      createHistory({
        items: [
          { title: 'Submitted to CertiBuild Europe', date: 'Nov 21, 2026' },
          { title: 'All requirements passed', date: 'Nov 18, 2026' },
          { title: 'Material created', date: 'Nov 2, 2026' }
        ]
      })
    )
}
