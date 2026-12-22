import { coverLink } from '../../utils/cover-link.js'
import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

export const createObjectRow = ({ name, meta, icon = 'cube', badge, action, onOpen } = {}) =>
  h(
    'div',
    'ss-object-row',
    {},
    svg(icon, 'ss-object-row__icon'),
    h(
      'div',
      'ss-object-row__text',
      {},
      h('p', 'ss-object-row__name', {}, onOpen ? coverLink(name, { onOpen }) : name),
      (badge || meta) &&
        h('div', 'ss-object-row__meta-row', {}, badge && createBadge(badge), meta && h('span', 'ss-object-row__meta', {}, meta))
    ),
    action && createIconButton({ type: 'gray', importance: 'outlined', size: 'sm', ...action })
  )

export const createMaterialRow = ({ name, meta, icon = 'cube', badge, button, href, onOpen } = {}) =>
  h(
    'div',
    'ss-material-row',
    {},
    svg(icon, 'ss-material-row__icon'),
    h(
      'div',
      'ss-material-row__text',
      {},
      h('p', 'ss-material-row__name', {}, coverLink(name, { href, onOpen })),
      meta && h('p', 'ss-material-row__meta', {}, meta)
    ),
    badge && createBadge(badge),
    button && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...button }),
    svg('chevron-right', 'ss-material-row__chevron')
  )

export const createMaterialCard = ({ name, meta, icon = 'cube', badge, href, onOpen } = {}) =>
  h(
    'div',
    'ss-material-card',
    {},
    svg(icon, 'ss-material-card__icon'),
    h(
      'div',
      'ss-material-card__text',
      {},
      h('p', 'ss-material-card__name', { title: name }, coverLink(name, { href, onOpen })),
      (badge || meta) &&
        h('div', 'ss-material-card__meta-row', {}, badge && createBadge(badge), meta && h('span', 'ss-material-card__meta', {}, meta))
    )
  )
