import { createButton } from '../../src/components/button/button.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createIconButton } from '../../src/components/icon-button/icon-button.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createTabs } from '../../src/components/tabs/tabs.js'
import { h } from '../../src/utils/dom.js'
import { dataTable, viewOf } from '../app/data-table.js'
import { archive, groupOf, inReview, noteOf, openMaterial, removeMaterial, statusOf, upgradeOrCreate, withdraw } from '../app/materials.js'
import { refresh, route } from '../app/router.js'
import { activeMaterials, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { moreMenu } from '../app/ui.js'
import { badge } from '../data/badges.js'
import { fillCard } from './parts.js'
import { importDialog, inviteDialog } from './dialogs.js'

const tabs = ['All', 'Needs attention', 'In progress', 'Ready to submit', 'In certification', 'Certified']

export const rowMenu = (label, items) =>
  moreMenu(createIconButton({ icon: 'ellipsis-horizontal', label, type: 'gray', importance: 'text', size: 'xs' }), items, { label, floating: true })

const materialMenu = (material) =>
  rowMenu(`Actions for ${material.name}`, [
    { label: 'Open material', icon: 'arrow-right', onSelect: () => openMaterial(material) },
    { label: 'Invite team member', icon: 'user-plus', onSelect: () => inviteDialog({ material }) },
    inReview(material)
      ? { label: 'Withdraw certification', icon: 'archive-box', type: 'destructive', onSelect: () => withdraw(material) }
      : { label: 'Archive material', icon: 'archive-box', onSelect: () => archive(material) },
    !inReview(material) &&
      state.role === 'Org Admin' && { label: 'Delete material', icon: 'trash', type: 'destructive', onSelect: () => removeMaterial(material) }
  ])

const heading = (actions) =>
  createPageHeading({
    title: 'Materials',
    description: 'Prepare, certify and keep your construction materials compliant in one place.',
    ...(actions && {
      secondary: { label: 'Import catalog', leftIcon: 'arrow-up-tray', onclick: importDialog },
      primary: { label: 'New material', leftIcon: 'plus', onclick: upgradeOrCreate }
    })
  })

const unique = (list) => [...new Set(list)]

const list = () => {
  const materials = activeMaterials()
  const shell = (content) => page({ breadcrumbs: [['Materials']], askAi: activeMaterials().length ? 'Which materials expire soon?' : 'What files do I need for a new material?', content })
  if (!materials.length)
    return shell([
      heading(false),
      fillCard(
        createEmptyState({
          title: 'No materials yet',
          description: 'Add your first material. AI suggests the standard and tells you which files to upload. Your first full analysis is free.',
          actions: [createButton({ label: 'New material', leftIcon: 'plus', size: 'sm', onclick: upgradeOrCreate })]
        })
      )
    ])
  const tab = state.view.materialsTab ?? 'All'
  const inTab = (name) => materials.filter((material) => name === 'All' || groupOf(material) === name)
  return shell([
    heading(true),
    createTabs({
      label: 'Material status',
      items: tabs.map((label) => ({ label, badge: String(inTab(label).length), selected: label === tab })),
      onChange: (index) => {
        viewOf('materials').page = 1
        update({ view: { ...state.view, materialsTab: tabs[index] } })
        refresh()
      }
    }),
    dataTable({
      name: 'materials',
      title: tab === 'All' ? 'All materials' : tab,
      searchLabel: 'Search by name, code or standard',
      noun: 'materials',
      tall: true,
      perPage: 7,
      minWidth: 1100,
      items: () => inTab(tab),
      search: (item) => [item.name, item.code, item.standard, item.listOwner ?? item.owner, item.updated, statusOf(item), noteOf(item)].join(' '),
      filters: [
        { key: 'standard', label: 'Standard', options: unique(materials.map(({ standard }) => standard)), value: ({ standard }) => standard },
        { key: 'owner', label: 'Owner', options: unique(materials.map((item) => item.listOwner ?? item.owner)), value: (item) => item.listOwner ?? item.owner }
      ],
      date: { label: 'Updated', value: ({ date }) => date },
      columns: [
        { label: 'Material', width: '270px' },
        { label: 'Standard', width: '140px' },
        { label: 'Owner', width: '170px' },
        { label: 'Updated', width: '120px' },
        { label: 'Status', width: '150px' },
        { label: 'Additional info' },
        { label: '', width: '64px' }
      ],
      row: (material) => ({
        onOpen: () => openMaterial(material),
        cells: [
          { text: material.name, icon: 'cube' },
          { text: material.standard, icon: 'book-open' },
          { type: 'user', text: material.listOwner ?? material.owner, avatar: { src: material.owner.startsWith(state.user.first) && !material.listOwner ? state.user.photo : '' } },
          material.updated,
          { type: 'badge', badge: badge(statusOf(material)) },
          noteOf(material),
          { type: 'actions', nodes: [materialMenu(material)] }
        ]
      }),
      empty: ({ query, filtered, clear }) =>
        query && !filtered.length
          ? createEmptyState({
              title: `No materials match “${query}”`,
              description: 'Check the spelling or search by standard, e.g. EN 10025-2.',
              actions: [
                createButton({ label: 'Clear search', leftIcon: 'solid/x-mark', type: 'gray', importance: 'outlined', size: 'sm', onclick: clear })
              ]
            })
          : !query && !filtered.length
            ? createEmptyState({ title: `No materials here`, description: `Materials with the status “${tab}” show here.` })
            : null
    })
  ])
}

route('/materials', list)

const variant = (label, values) => ({
  label,
  active: () =>
    state.account === (values.account ?? 'pro') &&
    (viewOf('materials').query || '') === (values.query ?? '') &&
    JSON.stringify(viewOf('materials').chosen) === JSON.stringify(values.chosen ?? {}),
  apply: () => {
    const { account = 'pro', ...rest } = values
    update({ account, view: { ...state.view, materialsTab: 'All', materials: { query: '', chosen: {}, range: null, page: 1, ...rest } } })
  }
})
states('/materials', () => [
  variant('All materials', {}),
  variant('Search typed', { query: 'beam' }),
  variant('Filters applied', { chosen: { standard: ['EN 10025-2'], owner: ['Emily Carter', 'Tom Greaver'] } }),
  variant('No results, search', { query: 'HEA-200' }),
  variant('No results, search and filters', { query: 'HEA-200', chosen: { standard: ['EN 10025-2'] } }),
  variant('Empty, first material', { account: 'new' }),
  variant('Free plan, 1 material used', { account: 'trial' })
])
