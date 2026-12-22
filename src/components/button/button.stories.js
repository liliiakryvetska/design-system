import { iconNames } from '../../icons/icons.js'
import { buttonImportances, buttonSizes, buttonTypes, createButton } from './button.js'

const icons = [undefined, ...iconNames.filter((name) => name !== 'loading')]
const states = ['default', 'hovered', 'pressed', 'loading', 'focused', 'disabled']

const element = (tag, className, ...children) => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

const withState = (args, state) => {
  const button = createButton({ ...args, loading: state === 'loading', disabled: state === 'disabled' })
  if (['hovered', 'pressed', 'focused'].includes(state)) button.dataset.state = state
  return button
}

const matrix = (type) =>
  element(
    'div',
    'catalog-stack',
    ...buttonImportances
      .filter((importance) => !(type === 'gray' && importance === 'filled'))
      .map((importance) => {
        const table = element('table', 'catalog-matrix')
        table.createCaption().textContent = importance
        const head = table.createTHead().insertRow()
        head.append(element('th', '', 'State'), ...buttonSizes.map((size) => element('th', '', size)))
        const body = table.createTBody()
        states.forEach((state) => {
          const row = body.insertRow()
          row.append(element('th', '', state))
          buttonSizes.forEach((size) =>
            row.insertCell().append(
              withState({ type, importance, size, leftIcon: 'plus', rightIcon: 'chevron-down' }, state)
            )
          )
        })
        return element('div', 'catalog-scroll', table)
      })
  )

export default {
  title: 'Components/Button',
  render: createButton,
  argTypes: {
    type: { control: 'inline-radio', options: buttonTypes },
    importance: { control: 'inline-radio', options: buttonImportances },
    size: { control: 'inline-radio', options: buttonSizes },
    leftIcon: { control: 'select', options: icons },
    rightIcon: { control: 'select', options: icons }
  },
  args: { label: 'Button text', type: 'primary', importance: 'filled', size: 'base', disabled: false, loading: false }
}

export const Playground = {}
export const Primary = { render: () => matrix('primary') }
export const Destructive = { render: () => matrix('destructive') }
export const Green = { render: () => matrix('green') }
export const Gray = { render: () => matrix('gray') }
export const LongText = {
  render: () =>
    element(
      'div',
      'catalog-narrow',
      createButton({ label: 'Send the permit application for a second review', leftIcon: 'plus' })
    )
}
