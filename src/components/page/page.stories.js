import { list, matrix, setState, width } from '../../../.storybook/catalog.js'
import { createCard, createCommunication, createKpiCard } from '../card/card.js'
import { createChat } from '../chat/chat.js'
import { createMaterialRow } from '../material/material.js'
import { createNextStep } from '../progress/progress.js'
import { createHeader, createNavItem, createPage, createPageHeading, createSidebar, createUsageCard } from './page.js'

const suggestions = ['Which requirements are still open?', 'What changed in the latest EN 10025-2?', 'Which certificates expire this quarter?']
const sidebar = () =>
  createSidebar({
    items: [
      { label: 'Home', icon: 'home', selected: true },
      { label: 'Materials', icon: 'cube', badge: 12 },
      { label: 'Notifications', icon: 'bell', badge: 3 },
      { label: 'Standards', icon: 'book-open' },
      {
        label: 'Settings',
        icon: 'cog-6-tooth',
        items: ['My profile', 'Company', 'Team & roles', 'Plan & AI usage', 'Billing'].map((label) => ({ label }))
      }
    ],
    recent: ['WB-240 Welded steel beam', 'HEB-300 Hot-rolled beam', 'CP-12 Connection plate'].map((label) => ({ label })),
    usage: { used: 12, total: 20, plan: 'Pro' },
    account: { name: 'Emily Carter', company: 'Northbeam Steel' }
  })
const header = (options) =>
  createHeader({
    breadcrumbs: [{ label: 'Home' }],
    askAi: { suggestions },
    primary: { label: 'New material', leftIcon: 'plus' },
    ...options
  })
const content = () => [
  createPageHeading({ title: 'Good morning, Emily', description: 'Here is what needs your attention today.' }),
  createCard({
    title: 'Next steps',
    content: [
      createNextStep({ number: 1, status: 'completed', title: 'Create a material' }),
      createNextStep({
        number: 2,
        status: 'current',
        title: 'Upload files',
        description: 'Specs, drawings, test reports and mill certificates.',
        button: { label: 'Upload', leftIcon: 'arrow-up-tray' }
      }),
      createNextStep({ number: 3, title: 'Submit for certification' })
    ]
  }),
  createMaterialRow({ name: 'WB-240 Welded steel beam', meta: 'EN 10025-2', badge: { label: 'In progress', theme: 'yellow' }, href: '#' }),
  createKpiCard({ title: 'In progress', value: 4, href: '#' }),
  createCommunication({ title: 'Good to know', description: 'AI summarized what changed. Check the clauses in the source file before you act.' })
]
const states = ['default', 'hovered', 'pressed', 'focused', 'selected']

export default { title: 'Components/Page' }

export const Page = {
  parameters: { layout: 'fullscreen' },
  render: () => createPage({ sidebar: sidebar(), header: header(), content: content() })
}
export const PageWithChat = {
  parameters: { layout: 'fullscreen' },
  render: () => createPage({ sidebar: sidebar(), header: header(), content: content(), chat: createChat({ suggestions, context: 'Home', contextIcon: 'home' }) })
}
export const Sidebar = {
  render: () => {
    const node = sidebar()
    node.style.height = '900px'
    return node
  }
}
export const NavItem = {
  render: () =>
    matrix({
      columns: ['parent', 'child', 'with badge', 'expandable'],
      rows: states,
      cell: (state, type) =>
        width(
          216,
          setState(
            createNavItem({
              label: 'Materials',
              icon: 'cube',
              child: type === 'child',
              badge: type === 'with badge' ? 12 : undefined,
              expanded: type === 'expandable' ? false : undefined,
              selected: state === 'selected'
            }),
            state === 'selected' ? 'default' : state
          )
        )
    })
}
export const UsageCard = {
  render: () =>
    list({
      default: width(216, createUsageCard({ used: 12, total: 20, plan: 'Pro' })),
      'with upgrade': width(
        216,
        createUsageCard({ used: 18, total: 20, plan: 'Free', button: { label: 'Upgrade to Pro', leftIcon: 'arrow-up-circle' } })
      )
    })
}
export const Header = {
  parameters: { layout: 'fullscreen' },
  render: () =>
    list({
      default: header(),
      'two actions': header({
        breadcrumbs: [{ label: 'Materials' }, { label: 'WB-240 Welded steel beam' }],
        secondary: { label: 'Export' },
        primary: { label: 'Prepare submission' }
      })
    })
}
export const Heading = {
  render: () =>
    list({
      default: createPageHeading({
        title: 'Materials',
        description: 'Everything you are preparing, certifying and keeping compliant.',
        primary: { label: 'New material', leftIcon: 'plus' }
      }),
      'all parts': createPageHeading({
        title: 'WB-240 Welded steel beam',
        status: { label: 'In progress', theme: 'yellow' },
        description: 'Everything you are preparing, certifying and keeping compliant.',
        standard: 'EN 10025-2:2019',
        secondary: { label: 'Export' },
        primary: { label: 'Prepare submission' },
        more: {}
      })
    })
}
