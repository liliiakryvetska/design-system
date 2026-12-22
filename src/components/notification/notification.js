import { coverLink } from '../../utils/cover-link.js'
import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

const icons = { critical: 'exclamation-circle', warning: 'exclamation-triangle', info: 'information-circle' }
export const notificationSeverities = Object.keys(icons)

export const createNotification = ({ severity = 'info', title, description, badges = [], time, button, menu, href, onOpen } = {}) =>
  h(
    'article',
    `ss-notification ss-notification--${severity}`,
    {},
    h('span', 'ss-notification__frame', { role: 'img', 'aria-label': severity }, svg(icons[severity])),
    h(
      'div',
      'ss-notification__text',
      {},
      h('p', 'ss-notification__title', {}, coverLink(title, { href, onOpen })),
      description && h('p', 'ss-notification__description', {}, description),
      (badges.length > 0 || time) &&
        h(
          'div',
          'ss-notification__meta',
          {},
          ...badges.map((badge) => createBadge({ style: 'outlined', ...badge })),
          time && h('span', 'ss-notification__time', {}, time)
        )
    ),
    (button || menu) &&
      h(
        'div',
        'ss-notification__actions',
        {},
        button && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...button }),
        menu &&
          createIconButton({ icon: 'ellipsis-horizontal', label: 'More actions', type: 'gray', importance: 'text', size: 'sm', ...menu })
      )
  )
