import { list, matrix, setState, stack, width } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { createHelperText, createInput, createTextField, helperTypes, inputSizes, inputTypes } from './input.js'

const states = ['default', 'hovered', 'focused', 'error', 'disabled']
const field = (state, options) =>
  setState(
    createTextField({ ...options, 'aria-label': 'Example', error: state === 'error', disabled: state === 'disabled' }),
    ['hovered', 'focused'].includes(state) ? state : undefined
  )

const table = (type, filled) =>
  stack(
    ...['Empty', 'Filled'].map((title) =>
      matrix({
        title,
        columns: inputSizes,
        rows: states,
        cell: (state, size) =>
          h('div', 'catalog-field', {}, field(state, { type, size, value: title === 'Filled' ? filled : '' }))
      })
    )
  )

export default {
  title: 'Components/Input',
  render: (args) => width(400, createInput(args)),
  argTypes: {
    type: { control: 'inline-radio', options: inputTypes },
    size: { control: 'inline-radio', options: inputSizes },
    helperType: { control: 'inline-radio', options: helperTypes }
  },
  args: {
    label: 'Project name',
    placeholder: 'Harbor Tower',
    helper: 'Use the name from the permit.',
    helperType: 'default',
    type: 'default',
    size: 'large',
    optional: false,
    disabled: false
  }
}

export const Playground = {}
export const Default = { render: () => table('default', 'Harbor Tower') }
export const Currency = { render: () => table('currency', '1,250.00') }
export const TextArea = { render: () => table('textarea', 'Sealed drawings attached.') }
export const Tags = {
  render: () =>
    list(
      Object.fromEntries(
        states.map((state) => [
          state,
          h(
            'div',
            'catalog-field',
            {},
            field(state, {
              type: 'tags',
              placeholder: 'Add email',
              tags: ['jake.miller@harborbuild.com', 'tom.greaver@harborbuild.com']
            })
          )
        ])
      )
    )
}
export const IconsBadgeAndButton = {
  render: () =>
    matrix({
      columns: inputSizes,
      rows: ['icons', 'badge', 'button'],
      cell: (row, size) =>
        h(
          'div',
          'catalog-field',
          {},
          createTextField({
            size,
            'aria-label': 'Example',
            ...(row === 'icons' && { leftIcon: 'magnifying-glass', rightIcon: 'chevron-down' }),
            ...(row === 'badge' && { badge: 'Issued' }),
            ...(row === 'button' && { button: createButton({ label: 'Apply', size: 'xs' }) })
          })
        )
    })
}
export const HelperText = {
  render: () => list(Object.fromEntries(helperTypes.map((type) => [type, createHelperText({ type })])))
}
export const LongText = {
  render: () =>
    width(
      280,
      createInput({
        label: 'Full legal name of the company that submits the permit application',
        optional: true,
        value: 'Harbor Building and Marine Engineering Partners of Greater Miami',
        helper: 'The name must match the state licence exactly, including the legal form.',
        helperType: 'error'
      })
    )
}
