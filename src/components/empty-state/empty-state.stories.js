import { width } from '../../../.storybook/catalog.js'
import { createButton } from '../button/button.js'
import { createEmptyState } from './empty-state.js'

const description = 'When you submit a permit application, it will show up here with its status.'

export default { title: 'Components/Empty state' }

export const Default = {
  render: () =>
    createEmptyState({ description, actions: [createButton({ label: 'New application', size: 'sm', leftIcon: 'plus' })] })
}
export const TwoButtons = {
  render: () =>
    createEmptyState({
      description,
      actions: [
        createButton({ label: 'New application', size: 'sm', leftIcon: 'plus' }),
        createButton({ label: 'Import', size: 'sm', importance: 'outlined' })
      ]
    })
}
export const Compact = { render: () => width(520, createEmptyState({ description, compact: true })) }
export const LongText = {
  render: () =>
    width(
      320,
      createEmptyState({
        compact: true,
        title: 'No results for “impact resistant sliding glass door assembly”',
        description
      })
    )
}
