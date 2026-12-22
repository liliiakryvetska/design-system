import { coverLink } from '../../utils/cover-link.js'
import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createMascot } from '../mascot/mascot.js'
import { createDotPattern } from '../pattern/pattern.js'

export const createCard = ({ title, description, action, onAction, content = [], flush = false } = {}) => {
  const button = action && createButton({ type: 'gray', importance: 'text', size: 'sm', ...(typeof action === 'string' ? { label: action } : action) })
  if (button) button.addEventListener('click', () => onAction?.())
  return h(
    'section',
    `ss-card${flush ? ' ss-card--flush' : ''}`,
    {},
    title &&
      h(
        'header',
        'ss-card__header',
        {},
        h('div', 'ss-card__title-row', {}, h('h2', 'ss-card__title', {}, title), button),
        description && h('p', 'ss-card__description', {}, description)
      ),
    h('div', 'ss-card__content', {}, ...[content].flat())
  )
}

export const createKpiCard = ({ title = 'In progress', value = 0, color = 'blue', values, href, onOpen } = {}) =>
  h(
    'div',
    'ss-card ss-kpi-card',
    {},
    h(
      'div',
      'ss-kpi-card__header',
      {},
      h('p', 'ss-kpi-card__title', {}, coverLink(title, { href, onOpen })),
      (href || onOpen) && svg('arrow-up-right', 'ss-kpi-card__icon')
    ),
    h('div', 'ss-kpi-card__body', {}, h('p', 'ss-kpi-card__value', {}, String(value)), createDotPattern({ color, values }))
  )

export const createStatCard = ({ title, value = 0, badge } = {}) =>
  h(
    'div',
    'ss-card ss-stat-card',
    {},
    title && h('p', 'ss-stat-card__title', {}, title),
    h('div', 'ss-stat-card__row', {}, h('p', 'ss-stat-card__value', {}, String(value)), badge && createBadge(badge))
  )

export const createCommunication = ({ title, description, mascot = 'hint' } = {}) =>
  h(
    'aside',
    'ss-card ss-communication',
    {},
    createMascot({ type: mascot, size: 48 }),
    h(
      'div',
      'ss-communication__text',
      {},
      title && h('p', 'ss-communication__title', {}, title),
      h('p', 'ss-communication__description', {}, description)
    )
  )
