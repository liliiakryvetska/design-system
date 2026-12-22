import { h } from '../../utils/dom.js'

export const createSpinner = ({ label = 'Loading' } = {}) =>
  h(
    'span',
    'ss-spinner',
    { role: 'img', 'aria-label': label },
    ...Array.from({ length: 8 }, (_, index) =>
      h('span', 'ss-spinner__dot', { style: `--dot: var(--ss-icon-spinner-dot-${index + 1}); --angle: ${index * 45}deg` })
    )
  )
