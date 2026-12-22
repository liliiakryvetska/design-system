import { matrix, width } from '../../../.storybook/catalog.js'
import { createInfoLine, infoLineTypes } from './info-line.js'

const sample = { title: 'Owner', icon: 'user', value: 'Jake Miller', badge: 'Owner', copy: true }

export default {
  title: 'Components/Info line',
  argTypes: {
    type: { control: 'inline-radio', options: infoLineTypes },
    alignment: { control: 'inline-radio', options: ['horizontal', 'vertical'] }
  },
  args: { ...sample, type: 'read', alignment: 'horizontal' },
  render: (args) => width(400, createInfoLine(args))
}

export const Playground = {}
export const AllTypes = {
  render: () =>
    matrix({
      columns: ['horizontal', 'vertical'],
      rows: infoLineTypes,
      cell: (type, alignment) => width(353, createInfoLine({ ...sample, type, alignment }))
    })
}
export const LongText = {
  render: () =>
    width(
      320,
      createInfoLine({
        title: 'Address of the construction site',
        icon: 'map-pin',
        value: '1450 Brickell Avenue, Suite 1900, Miami, Florida 33131',
        copy: true
      })
    )
}
