import { list, setState } from '../../../.storybook/catalog.js'
import { createButton } from '../button/button.js'
import { attachTooltip, createInfoIcon, createTooltip, tooltipPlacements } from './tooltip.js'

const infoIcon = (state) => {
  const anchor = createInfoIcon()
  anchor.style.marginTop = '32px'
  if (state !== 'default') setState(anchor.firstElementChild, state)
  return setState(anchor, state)
}

export default {
  title: 'Components/Tooltip',
  argTypes: { placement: { control: 'inline-radio', options: tooltipPlacements } },
  args: { text: 'Tooltip text', placement: 'bottom' },
  render: (args) => attachTooltip(createButton({ label: 'Hover me', type: 'gray', importance: 'outlined' }), args),
  parameters: { layout: 'centered' }
}

export const Playground = {}
export const Placements = {
  render: () => list(Object.fromEntries(tooltipPlacements.map((placement) => [placement, createTooltip({ placement })])))
}
export const InfoIcon = {
  render: () => list(Object.fromEntries(['default', 'hovered', 'focused'].map((state) => [state, infoIcon(state)])))
}
export const LongText = {
  render: () => createTooltip({ text: 'The reviewer needs a sealed drawing before the permit can move to the next step.' })
}
