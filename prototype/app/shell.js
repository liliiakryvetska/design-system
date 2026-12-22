import { createAlert } from '../../src/components/alert/alert.js'
import { createHeader, createPage, createSidebar } from '../../src/components/page/page.js'
import { h } from '../../src/utils/dom.js'
import { ask, buildChat, openChat, pageSuggestions } from './chat.js'
import { go, path } from './router.js'
import { pageSkeleton } from './skeleton.js'
import { state, update } from './store.js'
import { modal } from './ui.js'

const isAdmin = () => state.role === 'Org Admin'

const settingsItems = () =>
  [
    ['My profile', '/settings/profile'],
    ['Company', '/settings/company'],
    isAdmin() && ['Team & roles', '/settings/team'],
    isAdmin() && ['Plan & AI usage', '/settings/plan'],
    isAdmin() && ['Billing', '/settings/billing']
  ]
    .filter(Boolean)
    .map(([label, target]) => ({ label, href: `#${target}`, selected: path().startsWith(target) }))

export const activeMaterials = () =>
  state.materials.filter(({ archived, fresh, id }) => !archived && (state.account === 'pro' || fresh || (state.account === 'trial' && id === 'wb-240')))
export const openNotifications = () => (state.homeClear || state.account !== 'pro' ? [] : state.notifications.open)
export const person = () => (isAdmin() ? `${state.user.first} ${state.user.last}` : 'Jake Miller')

const sidebar = () => {
  const pro = state.account === 'pro'
  const inside = (section) => path() === section || path().startsWith(`${section}/`)
  const materials = activeMaterials()
  const unread = openNotifications().length
  const recent = (pro ? ['wb-240', 'heb-300', 'cp-12'] : ['wb-240'])
    .map((id) => materials.find((material) => material.id === id))
    .filter((material) => material && state.account !== 'new')
  return createSidebar({
    homeHref: '#/home',
    items: [
      { label: 'Home', icon: 'home', href: '#/home', selected: inside('/home') },
      { label: 'Materials', icon: 'cube', href: '#/materials', selected: inside('/materials'), badge: pro ? String(materials.length) : undefined },
      { label: 'Notifications', icon: 'bell', href: '#/notifications', selected: inside('/notifications'), badge: unread ? String(unread) : undefined },
      { label: 'Standards', icon: 'book-open', href: '#/standards', selected: inside('/standards') },
      { label: 'Settings', icon: 'cog-6-tooth', items: settingsItems(), expanded: inside('/settings') }
    ],
    recent: recent.map(({ id, name }) => ({ label: name, href: `#/materials/${id}` })),
    usage: pro
      ? { ...state.usage, plan: 'Pro' }
      : {
          used: state.account === 'trial' ? 1 : 0,
          total: 1,
          plan: { label: 'Free', theme: 'gray' },
          button: { label: 'Upgrade to Pro', leftIcon: 'arrow-up-circle', type: 'gray', importance: 'outlined', onclick: () => (path() === '/settings/plan' ? import('../screens/settings.js').then(({ payForPro }) => payForPro()) : go('/settings/plan')) }
        },
    account: { name: person(), src: isAdmin() ? state.user.photo : '', company: state.company.name.replace(/ Inc\.$/, '') },
    onSignOut: () => {
      update({ returnTo: '/home', chat: { ...state.chat, open: false } })
      go('/sign-in')
    }
  })
}

const offlineAlert = () =>
  createAlert({
    severity: 'warning',
    title: "You're offline",
    description: "You can keep browsing. We'll save new changes and sync them when the connection is back.",
    closable: false
  })

const lockOffline = (page) => {
  page.querySelectorAll('main button').forEach((button) => {
    if (/^(Upload|Submit|Resubmit|Import|Browse|Replace)/.test(button.textContent.trim())) button.disabled = true
  })
}

const expiredDialog = () => {
  if (document.querySelector('dialog[data-expired]')) return
  const dialog = modal({
    title: "You've been signed out",
    closable: false,
    content: [
      h(
        'p',
        'pt-text ss-text-sm-normal pt-tone-secondary',
        {},
        "For your security we sign you out after 12 hours without activity. Sign in again to continue. You'll come back to this page."
      )
    ],
    right: [
      {
        label: 'Sign in again',
        onclick: (button, node) => {
          node.close()
          update({ expired: false, returnTo: path() })
          go('/sign-in')
        }
      }
    ]
  })
  dialog.dataset.expired = 'true'
}

export const page = ({ breadcrumbs, askAi, content }) => {
  const body = state.loading && !['/materials', '/standards'].includes(path()) ? pageSkeleton() : [content].flat(2)
  const node = createPage({
    sidebar: sidebar(),
    header: createHeader({
      breadcrumbs: breadcrumbs.map(([label, target], index) => ({
        label,
        href: target ? `#${target}` : undefined,
        current: index === breadcrumbs.length - 1
      })),
      askAi: state.chat.open ? undefined : { placeholder: askAi, suggestions: pageSuggestions(), onAsk: ask, onOpen: openChat }
    }),
    content: [state.offline && offlineAlert(), ...body].filter(Boolean),
    chat: state.chat.open ? buildChat() : undefined
  })
  if (state.offline) lockOffline(node)
  if (state.expired) setTimeout(expiredDialog)
  return node
}

export const columns = (main, side, width = 400) =>
  h(
    'div',
    `pt-columns${width === 400 ? '' : ` pt-columns--${width}`}`,
    {},
    h('div', 'pt-main pt-stack pt-gap-4', {}, ...[main].flat()),
    h('div', 'pt-side pt-stack pt-gap-4', {}, ...[side].flat())
  )
