import { matrix, setState, stack } from '../../../.storybook/catalog.js'
import { buttonImportances, buttonSizes, buttonTypes } from '../button/button.js'
import { createIconButton } from './icon-button.js'

const states = ['default', 'hovered', 'pressed', 'loading', 'focused', 'disabled']

const statesOf = (type) =>
  stack(
    ...buttonImportances
      .filter((importance) => !(type === 'gray' && importance === 'filled'))
      .map((importance) =>
        matrix({
          title: importance,
          columns: buttonSizes,
          rows: states,
          cell: (state, size) =>
            setState(
              createIconButton({
                label: 'Add',
                type,
                importance,
                size,
                loading: state === 'loading',
                disabled: state === 'disabled'
              }),
              ['hovered', 'pressed', 'focused'].includes(state) ? state : undefined
            )
        })
      )
  )

export default {
  title: 'Components/Icon button',
  render: createIconButton,
  argTypes: {
    type: { control: 'inline-radio', options: buttonTypes },
    importance: { control: 'inline-radio', options: buttonImportances },
    size: { control: 'inline-radio', options: buttonSizes }
  },
  args: { icon: 'plus', label: 'Add', type: 'primary', importance: 'filled', size: 'base', disabled: false, loading: false }
}

export const Playground = {}
export const Primary = { render: () => statesOf('primary') }
export const Destructive = { render: () => statesOf('destructive') }
export const Green = { render: () => statesOf('green') }
export const Gray = { render: () => statesOf('gray') }
