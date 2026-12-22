import { h, icon as svg } from '../../utils/dom.js'
import { createAvatar } from '../avatar/avatar.js'
import { createBadge } from '../badge/badge.js'
import { createBreadcrumbs } from '../breadcrumbs/breadcrumbs.js'
import { createButton } from '../button/button.js'
import { createAskAi } from '../chat/chat.js'
import { createDropdownTitle } from '../dropdown/dropdown.js'
import { createIconButton } from '../icon-button/icon-button.js'
import { createLogo } from '../logo/logo.js'
import { createProgress } from '../table/table.js'

export const createNavItem = ({ label = 'Home', icon, badge, href = '#', child = false, selected = false, expanded, onclick } = {}) => {
  const expandable = expanded !== undefined
  return h(
    expandable ? 'button' : 'a',
    `ss-nav-item${child ? ' ss-nav-item--child' : ''}`,
    {
      type: expandable ? 'button' : undefined,
      href: expandable ? undefined : href,
      'aria-expanded': expandable ? String(expanded) : undefined,
      'aria-current': selected ? 'page' : undefined,
      onclick
    },
    icon && !child && svg(icon, 'ss-nav-item__icon'),
    h('span', 'ss-nav-item__label', { title: label }, label),
    badge !== undefined && createBadge({ label: badge, number: true }),
    expandable && svg('chevron-down', 'ss-nav-item__chevron')
  )
}

const createNavGroup = ({ items: children, expanded = false, ...item }) => {
  if (!children) return createNavItem(item)
  const list = h('div', 'ss-sidebar__children', {}, ...children.map((child) => createNavItem({ ...child, child: true })))
  list.hidden = !expanded
  const parent = createNavItem({
    ...item,
    expanded,
    onclick: () => {
      list.hidden = !list.hidden
      parent.setAttribute('aria-expanded', String(!list.hidden))
    }
  })
  return [parent, list]
}

export const createUsageCard = ({ title = 'AI analyses', used = 0, total = 20, plan, button } = {}) =>
  h(
    'div',
    'ss-usage-card',
    {},
    h(
      'div',
      'ss-usage-card__row',
      {},
      h('p', 'ss-usage-card__title', {}, title),
      plan && createBadge({ theme: 'yellow', style: 'outlined', ...(typeof plan === 'string' ? { label: plan } : plan) }),
      h('span', 'ss-usage-card__value', {}, `${used} of ${total}`)
    ),
    createProgress({ value: Math.round((used / total) * 100), label: title }),
    button && createButton({ size: 'xs', ...button })
  )

export const createSidebar = ({ items = [], recent = [], recentTitle = 'Recent materials', usage, account, homeHref = '#', onSignOut } = {}) =>
  h(
    'aside',
    'ss-sidebar',
    { 'aria-label': 'Sidebar' },
    h(
      'div',
      'ss-sidebar__top ss-scroll',
      {},
      h('div', 'ss-sidebar__logo', {}, h('a', '', { href: homeHref }, createLogo({ height: 28 }))),
      h('nav', 'ss-sidebar__group', { 'aria-label': 'Main' }, ...items.flatMap(createNavGroup)),
      recent.length > 0 &&
        h(
          'nav',
          'ss-sidebar__group',
          { 'aria-label': recentTitle },
          createDropdownTitle(recentTitle),
          ...recent.map((item) => createNavItem({ icon: 'cube', ...item }))
        )
    ),
    h(
      'div',
      'ss-sidebar__bottom',
      {},
      usage && createUsageCard(usage),
      account &&
        h(
          'div',
          'ss-sidebar__account',
          {},
          createAvatar({ name: account.name, src: account.src, size: 36 }),
          h(
            'div',
            'ss-sidebar__account-text',
            {},
            h('span', 'ss-sidebar__account-name', {}, account.name),
            h('span', 'ss-sidebar__account-company', {}, account.company)
          ),
          createIconButton({
            icon: 'arrow-left-start-on-rectangle',
            label: 'Sign out',
            type: 'gray',
            importance: 'text',
            size: 'base',
            onclick: onSignOut
          })
        )
    )
  )

export const createHeader = ({ breadcrumbs = [], askAi, secondary, primary } = {}) =>
  h(
    'header',
    'ss-header',
    {},
    h('div', 'ss-header__left', {}, createBreadcrumbs({ items: breadcrumbs })),
    askAi && createAskAi(askAi),
    secondary && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...secondary }),
    primary && createButton({ size: 'sm', ...primary })
  )

export const createPageHeading = ({ title, status, description, standard, secondary, primary, more } = {}) =>
  h(
    'div',
    'ss-page-heading',
    {},
    h(
      'div',
      'ss-page-heading__text',
      {},
      h('div', 'ss-page-heading__title-row', {}, h('h1', 'ss-page-heading__title', {}, title), status && createBadge(status)),
      description && h('p', 'ss-page-heading__description', {}, description),
      standard && h('p', 'ss-page-heading__standard', {}, svg('book-open'), h('span', '', {}, standard))
    ),
    (secondary || primary || more) &&
      h(
        'div',
        'ss-page-heading__actions',
        {},
        secondary && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...secondary }),
        primary && createButton({ size: 'sm', ...primary }),
        more &&
          createIconButton({ icon: 'ellipsis-horizontal', label: 'More actions', type: 'gray', importance: 'outlined', size: 'sm', ...more })
      )
  )

export const createPage = ({ sidebar, header, content = [], chat } = {}) => {
  const main = h('div', 'ss-page__main', {}, header, h('main', 'ss-page__content', {}, ...[content].flat()))
  const page = h('div', 'ss-page', {}, sidebar, main, chat)
  if (!sidebar || !header) return page
  const toggle = (open) => {
    if (open) page.dataset.menu = 'open'
    else delete page.dataset.menu
    menu.setAttribute('aria-expanded', String(open))
  }
  const menu = createIconButton({
    icon: 'bars-3',
    label: 'Open menu',
    type: 'gray',
    importance: 'outlined',
    size: 'sm',
    onclick: () => {
      toggle(true)
      sidebar.querySelector('a, button')?.focus()
    }
  })
  menu.classList.add('ss-page__menu')
  menu.setAttribute('aria-expanded', 'false')
  header.prepend(menu)
  sidebar.before(h('div', 'ss-page__shade', { onclick: () => toggle(false) }))
  sidebar.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !page.dataset.menu) return
    toggle(false)
    menu.focus()
  })
  return page
}
