import { list, width } from '../../../.storybook/catalog.js'
import { createCard } from '../card/card.js'
import { createRequirement, createTask, createTaskGroup, requirementStates, taskTypes } from './task.js'

const file = { label: 'Test report', icon: 'document-text' }
const requirement = (state, options) =>
  createRequirement({
    state,
    clause: '7.3',
    name: 'Impact energy KV at −20 °C',
    badges: [state === 'passed' ? { label: 'Passed', theme: 'green' } : { label: 'No evidence' }, file],
    onAskAi: () => {},
    ...options
  })
const task = (type, options) =>
  createTask({
    type,
    title: 'Fix the thickness mismatch',
    description: 'The specification says 8 mm (p. 3). Drawing v3 shows 6 mm in section A-A.',
    source: 'Drawing v3, specification',
    button: { label: 'Show in file' },
    menu: {},
    ...options
  })

export default { title: 'Components/Task' }

export const Requirement = {
  render: () =>
    list({
      ...Object.fromEntries(requirementStates.map((state) => [state, width(760, requirement(state))])),
      'with show in file': width(
        760,
        requirement('not-passed', { badges: [{ label: 'Conflict', theme: 'red' }, file], onShowInFile: () => {} })
      )
    })
}
export const TaskCard = {
  render: () => list(Object.fromEntries(taskTypes.map((type) => [type, width(760, task(type, { card: true }))])))
}
export const TaskList = {
  render: () =>
    width(
      760,
      createCard({
        flush: true,
        content: [
          createTaskGroup({ title: 'Blocking (2)', description: 'Do these before you submit.' }),
          task('blocking'),
          task('missing-evidence', { title: 'Add a mill certificate', source: 'WB-240 Welded steel beam', sourceIcon: 'cube' }),
          createTaskGroup({ title: 'To check (1)' }),
          task('to-check', { title: 'Check the yield strength' })
        ]
      })
    )
}
export const Narrow = {
  render: () =>
    list({ task: width(320, task('blocking', { card: true })), requirement: width(320, requirement('not-passed', { onShowInFile: () => {} })) })
}
