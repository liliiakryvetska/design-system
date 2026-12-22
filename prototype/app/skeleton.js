import { h } from '../../src/utils/dom.js'
import { row, stack } from './ui.js'

const block = (width, height, strong = false, round = false) =>
  h('span', `pt-skeleton${strong ? ' pt-skeleton--strong' : ''}${round ? ' pt-skeleton--round' : ''}`, {
    style: `display: block; width: ${width}px; max-width: 100%; height: ${height}px`
  })

const step = () => row(3, block(24, 24, false, true), stack('1-5', block(180, 12, true), block(320, 10)))
const card = (...content) => h('div', 'ss-card pt-card-skeleton', {}, ...content)
const stat = () => card(block(40, 20, true))
const line = () => row(6, block(110, 12), block(140, 12))

export const pageSkeleton = () => [
  stack(2, block(320, 28, true), block(160, 14)),
  row(6, block(72, 14), block(140, 14), block(96, 14), block(72, 14)),
  h(
    'div',
    'pt-columns',
    { 'aria-busy': 'true' },
    h(
      'div',
      'pt-main pt-stack pt-gap-4',
      {},
      card(block(120, 16, true), block(260, 12), block(640, 10), row(3, stat(), stat(), stat(), stat())),
      card(block(120, 16, true), step(), step(), step(), step(), step())
    ),
    h(
      'div',
      'pt-side pt-stack pt-gap-4',
      {},
      card(block(100, 16, true), line(), line(), line(), line(), line()),
      card(block(100, 16, true), line(), line())
    )
  )
]

const widths = [170, 90, 110, 70, 90, 150]
const shares = [270, 114, 130, 92, 114, 380]

const skeletonRow = (height, strong) =>
  h(
    'div',
    'pt-table-skeleton__row',
    {},
    ...widths.map((width, index) =>
      h('span', '', { style: `--share: ${shares[index]}` }, block(strong ? 60 : width, height, strong || index === 0))
    )
  )

export const tableSkeleton = () =>
  h('div', 'pt-table-skeleton', { 'aria-busy': 'true' }, skeletonRow(10, true), ...Array.from({ length: 7 }, () => skeletonRow(12, false)))
