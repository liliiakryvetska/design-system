import { matrix, setState, stack, width } from '../../../.storybook/catalog.js'
import { createButton } from '../button/button.js'
import { createInput } from '../input/input.js'
import { createAccordion, createAccordionHeader } from './accordion.js'

const action = () => createButton({ label: 'Add contact', size: 'xs', leftIcon: 'plus' })
const fields = () => [createInput({ label: 'Company name', placeholder: 'Harbor Build' }), createInput({ label: 'Email', placeholder: 'name@company.com' })]

export default {
  title: 'Components/Accordion',
  args: { title: 'Applicant information', expanded: true },
  render: (args) => width(700, createAccordion({ ...args, button: action(), content: fields() }))
}

export const Playground = {}
export const Group = {
  render: () =>
    width(
      700,
      createAccordion({ title: 'Applicant information', expanded: true, content: fields() }),
      createAccordion({ title: 'Project details', content: fields() }),
      createAccordion({ title: 'Documents', content: fields() })
    )
}
export const HeaderStates = {
  render: () =>
    matrix({
      columns: ['collapsed', 'expanded'],
      rows: ['default', 'hovered', 'pressed', 'focused'],
      cell: (state, column) =>
        width(420, setState(createAccordionHeader({ expanded: column === 'expanded', button: action() }), state))
    })
}
export const LongText = {
  render: () =>
    stack(
      width(
        320,
        createAccordion({ title: 'Contact people responsible for inspections at the building site', button: action(), content: fields() })
      )
    )
}
