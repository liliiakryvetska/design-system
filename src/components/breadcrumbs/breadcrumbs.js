import { h, icon as svg } from '../../utils/dom.js'

export const createBreadcrumb = ({ label = 'Page', href = '#', current = false } = {}) =>
  current
    ? h('span', 'ss-breadcrumbs__item', { 'aria-current': 'page' }, label)
    : h('a', 'ss-breadcrumbs__item', { href }, label)

export const createBreadcrumbs = ({ items = [] } = {}) =>
  h(
    'nav',
    '',
    { 'aria-label': 'Breadcrumbs' },
    h(
      'ol',
      'ss-breadcrumbs',
      {},
      ...items.flatMap((item, index) => [
        index > 0 && h('li', '', { 'aria-hidden': 'true' }, svg('slash', 'ss-breadcrumbs__separator')),
        h('li', '', {}, createBreadcrumb({ ...item, current: index === items.length - 1 }))
      ])
    )
  )
