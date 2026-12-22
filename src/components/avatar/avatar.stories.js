import { matrix } from '../../../.storybook/catalog.js'
import photo from '../mascot/images/default.png'
import { avatarSizes, createAvatar } from './avatar.js'

export default {
  title: 'Components/Avatar',
  render: createAvatar,
  argTypes: { size: { control: 'inline-radio', options: avatarSizes } },
  args: { name: 'Jake Miller', size: 40 }
}

export const Playground = {}
export const AllSizes = {
  render: () =>
    matrix({
      columns: ['photo', 'name', 'empty'],
      rows: avatarSizes,
      cell: (size, type) =>
        createAvatar({ size, name: type === 'empty' ? '' : 'Jake Miller', src: type === 'photo' ? photo : undefined })
    })
}
