import { matrix } from '../../../.storybook/catalog.js'
import { createMascot, mascotTypes } from './mascot.js'

export default {
  title: 'Foundations/Mascot',
  argTypes: { type: { control: 'inline-radio', options: mascotTypes } },
  args: { type: 'default', size: 240 },
  render: createMascot
}

export const Playground = {}
export const AllTypes = {
  render: () => matrix({ columns: [160, 64], rows: mascotTypes, cell: (type, size) => createMascot({ type, size }) })
}
