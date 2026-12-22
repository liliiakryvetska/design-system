import { h } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { createStepNumber } from '../stepper/stepper.js'

export const createSegmentedProgress = ({ passed = 0, total = 1, label = 'Requirements passed' } = {}) =>
  h(
    'div',
    'ss-segmented-progress',
    {
      role: 'progressbar',
      'aria-label': label,
      'aria-valuemin': 0,
      'aria-valuemax': total,
      'aria-valuenow': passed,
      'aria-valuetext': `${passed} of ${total}`
    },
    h(
      'div',
      'ss-segmented-progress__track',
      { style: `--total: ${total}; --passed: ${passed}` },
      passed > 0 && h('span', 'ss-segmented-progress__passed'),
      ...Array.from({ length: total - passed }, () => h('span', 'ss-segmented-progress__segment'))
    ),
    h('span', 'ss-segmented-progress__percent', {}, `${Math.round((passed / total) * 100)}%`)
  )

export const createNextStep = ({ number = 1, title, description, status = 'upcoming', button } = {}) =>
  h(
    'div',
    `ss-next-step ss-next-step--${status}`,
    { 'aria-current': status === 'current' ? 'step' : undefined },
    createStepNumber({ number, status }),
    h(
      'div',
      'ss-next-step__text',
      {},
      h('p', 'ss-next-step__title', {}, title),
      description && h('p', 'ss-next-step__description', {}, description)
    ),
    button &&
      createButton({
        type: status === 'current' ? 'primary' : 'gray',
        importance: status === 'current' ? 'filled' : 'outlined',
        size: 'sm',
        ...button
      })
  )

export const createHistoryItem = ({ title, date, latest = false, line = true } = {}) =>
  h(
    'li',
    `ss-history__item${latest ? ' ss-history__item--latest' : ''}`,
    {},
    h('span', 'ss-history__rail', { 'aria-hidden': 'true' }, h('span', 'ss-history__dot'), line && h('span', 'ss-history__line')),
    h('div', 'ss-history__text', {}, h('p', 'ss-history__title', {}, title), h('span', 'ss-history__date', {}, date))
  )

export const createHistory = ({ items = [] } = {}) =>
  h(
    'ol',
    'ss-history',
    {},
    ...items.map((item, index) => createHistoryItem({ latest: index === 0, line: index < items.length - 1, ...item }))
  )
