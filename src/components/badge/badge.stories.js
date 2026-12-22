import { matrix, stack } from '../../../.storybook/catalog.js'
import { badgeStyles, badgeThemes, createBadge } from './badge.js'

export default {
  title: 'Components/Badge',
  render: createBadge,
  argTypes: {
    theme: { control: 'inline-radio', options: badgeThemes },
    style: { control: 'inline-radio', options: badgeStyles }
  },
  args: { label: 'In review', theme: 'gray', style: 'outlined', number: false }
}

export const Playground = {}
export const AllThemes = {
  render: () =>
    stack(
      matrix({ title: 'Default', columns: badgeStyles, rows: badgeThemes, cell: (theme, style) => createBadge({ theme, style }) }),
      matrix({
        title: 'Number',
        columns: badgeStyles,
        rows: badgeThemes,
        cell: (theme, style) => createBadge({ label: 1, theme, style, number: true })
      }),
      matrix({
        title: 'With icon and remove button',
        columns: badgeStyles,
        rows: badgeThemes,
        cell: (theme, style) =>
          createBadge({ theme, style, icon: 'solid/exclamation-triangle', onRemove: (badge) => badge.remove() })
      })
    )
}
