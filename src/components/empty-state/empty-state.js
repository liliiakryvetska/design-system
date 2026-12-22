import { h } from '../../utils/dom.js'
import { createMascot } from '../mascot/mascot.js'

export const createEmptyState = ({ title = 'No applications yet', description, actions = [], compact = false, wide = false, mascot = 'empty' } = {}) =>
  h(
    'div',
    `ss-empty-state${compact ? ' ss-empty-state--compact' : ''}${wide ? ' ss-empty-state--wide' : ''}`,
    {},
    h(
      'div',
      'ss-empty-state__content',
      {},
      createMascot({ type: mascot, size: compact ? 64 : 160 }),
      h(
        'div',
        'ss-empty-state__text',
        {},
        h('p', 'ss-empty-state__title', {}, title),
        description && h('p', 'ss-empty-state__description', {}, description)
      )
    ),
    actions.length > 0 && h('div', 'ss-empty-state__actions', {}, ...actions)
  )
