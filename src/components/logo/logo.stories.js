import { matrix } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createLogo, logoVersions } from './logo.js'

const backgrounds = {
  primary: 'transparent',
  reversed: 'var(--ss-color-stone-900)',
  'on-orange': 'var(--ss-surface-brand-base)',
  black: 'var(--ss-color-white-100)',
  white: 'var(--ss-color-stone-900)'
}

export default {
  title: 'Foundations/Logo',
  argTypes: {
    type: { control: 'inline-radio', options: ['logo', 'mark'] },
    version: { control: 'inline-radio', options: logoVersions }
  },
  args: { type: 'logo', version: 'primary', height: 64 },
  render: createLogo
}

export const Playground = {}
export const AllVersions = {
  render: () =>
    matrix({
      columns: ['logo', 'mark'],
      rows: logoVersions,
      cell: (version, type) =>
        h('div', '', { style: `padding: 24px; background: ${backgrounds[version]}` }, createLogo({ type, version, height: 40 }))
    })
}
