import { h } from '../../utils/dom.js'
import { list, matrix } from '../../../.storybook/catalog.js'
import { createDotPattern, createSquarePattern, patternColors } from './pattern.js'

export default { title: 'Components/Pattern' }

export const Dots = {
  render: () =>
    matrix({
      columns: ['card', 'mini'],
      rows: patternColors,
      cell: (color, size) => createDotPattern({ color, mini: size === 'mini' })
    })
}
export const OwnData = {
  render: () => list({ 'rising activity': createDotPattern({ color: 'green', values: [1, 1, 2, 2, 3, 4, 5, 6] }) })
}
export const Squares = { render: () => h('div', 'catalog-scroll', {}, createSquarePattern()) }
