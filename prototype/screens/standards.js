import { createAlert } from '../../src/components/alert/alert.js'
import { createButton } from '../../src/components/button/button.js'
import { createCard, createCommunication } from '../../src/components/card/card.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createMaterialCard } from '../../src/components/material/material.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createTable } from '../../src/components/table/table.js'
import { createTabs } from '../../src/components/tabs/tabs.js'
import { h } from '../../src/utils/dom.js'
import { dataTable, viewOf } from '../app/data-table.js'
import { groupOf, openMaterial, statusOf, upgradeOrCreate } from '../app/materials.js'
import { go, path, refresh, route } from '../app/router.js'
import { activeMaterials, columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { drawer, stack, text, toast } from '../app/ui.js'
import { badge } from '../data/badges.js'
import { allStandards, changes, clauseDetails, clauses, findStandard, usedStandards } from '../data/standards.js'
import { fillCard, lines } from './parts.js'
import { notFound } from './system.js'

const openSource = (standard) => () =>
  toast('Source file opened', { description: `The official text of ${standard.full} opens from the publisher in a new tab.` })

const materialsOf = ({ code }) => activeMaterials().filter((material) => material.standard === code)

const list = () => {
  const materials = activeMaterials()
  const mine = usedStandards.filter((standard) => materialsOf(standard).length)
  const all = state.view.standardsTab === 'all'
  const shell = (content) => page({ breadcrumbs: [['Standards']], askAi: materials.length ? 'Which standards changed this year?' : 'Which standards apply to steel beams?', content })
  const tabs = createTabs({
    label: 'Standards',
    items: [
      { label: 'Used by your materials', badge: String(mine.length), selected: !all },
      { label: 'All standards', badge: String(allStandards.length), selected: all }
    ],
    onChange: (index) => {
      viewOf('standards').page = 1
      update({ view: { ...state.view, standardsTab: index ? 'all' : 'used' } })
      refresh()
    }
  })
  if (!materials.length && !all)
    return shell([
      createPageHeading({
        title: 'Standards',
        description: 'The standards your materials are checked against. SpecSure watches them and tells you when a new version affects you.'
      }),
      tabs,
      fillCard(
        createEmptyState({
          title: 'No standards yet',
          description: 'Standards appear here as soon as you add a material. SpecSure then watches them for new versions.',
          actions: [createButton({ label: 'New material', leftIcon: 'plus', size: 'sm', onclick: upgradeOrCreate })]
        })
      )
    ])
  const items = all ? allStandards : mine
  return shell([
    createPageHeading({ title: 'Standards' }),
    mine.some(({ id }) => id === 'en-10025-2') &&
      !state.view.standardAlertClosed &&
      createAlert({
        severity: 'warning',
        title: 'EN 10025-2 has a new version (2025)',
        description: `3 requirements affecting ${materialsOf(findStandard('en-10025-2')).length} of your materials may need review. Your certificates stay valid until you renew it.`,
        action: { type: 'primary', importance: 'filled', label: 'Review changes', leftIcon: 'arrows-right-left' },
        onAction: () => go('/standards/en-10025-2/versions'),
        onClose: () => update({ view: { ...state.view, standardAlertClosed: true } })
      }),
    tabs,
    dataTable({
      name: 'standards',
      title: 'All standards',
      searchLabel: 'Search by number or title',
      noun: 'standards',
      perPage: 10,
      tall: true,
      minWidth: 1000,
      items: () => items,
      search: ({ code, title, full, status }) => `${code} ${title} ${full} ${status}`,
      filters: [
        { key: 'status', label: 'Status', options: ['New version', 'Current', 'Under revision'], value: ({ status }) => status },
        {
          key: 'version',
          label: 'Version',
          options: ['2020 and newer', '2010 to 2019', 'Before 2010'],
          value: ({ version }) => {
            const year = Number(version.slice(0, 4))
            return year >= 2020 ? '2020 and newer' : year >= 2010 ? '2010 to 2019' : 'Before 2010'
          }
        }
      ],
      columns: [
        { label: 'Standard', width: '180px' },
        { label: 'Title' },
        { label: 'Version in use', width: '140px' },
        { label: 'Status', width: '200px' },
        { label: 'Your materials', width: '140px' },
        { label: 'Requirements', width: '140px' },
        { label: '', width: '64px' }
      ],
      row: (standard) => ({
        onOpen: () => go(`/standards/${standard.id}`),
        cells: [
          { text: standard.code, icon: 'book-open' },
          standard.title,
          standard.version,
          { type: 'badge', badge: badge(standard.status) },
          String(materialsOf(standard).length),
          String(standard.total),
          { type: 'actions', actions: [{ icon: 'chevron-right', label: `Open ${standard.code}`, onclick: () => go(`/standards/${standard.id}`) }] }
        ]
      })
    })
  ].filter(Boolean))
}

const tabNames = ['', '/versions', '/materials']

const shell = (standard, tab, content) => {
  const materials = materialsOf(standard)
  const newer = standard.status === 'New version'
  return page({
    breadcrumbs: [['Standards', '/standards'], [standard.code]],
    askAi: { '': 'What does clause 7.3 require?', '/versions': newer ? 'What changed in the 2025 version?' : 'When will the next version come out?', '/materials': 'Which materials use the old version?' }[tab],
    content: [
      createPageHeading({
        title: standard.full,
        status: badge(standard.status),
        description: standard.description ?? standard.title,
        secondary: { label: 'Open source file', leftIcon: 'arrow-top-right-on-square', onclick: openSource(standard) },
        primary:
          tab === '/versions' && newer
            ? { label: 'Review impact', leftIcon: 'document-chart-bar', onclick: () => go('/notifications/en-10025-2') }
            : undefined
      }),
      createTabs({
        label: 'Standard sections',
        items: [
          { label: 'Requirements', badge: String(standard.total), selected: tab === '' },
          { label: 'Versions & changes', badge: newer ? '3' : undefined, selected: tab === '/versions' },
          { label: 'Your materials', badge: String(materials.length), selected: tab === '/materials' }
        ],
        onChange: (index) => go(`/standards/${standard.id}${tabNames[index]}`)
      }),
      content
    ]
  })
}

const materialCard = (material, meta) =>
  createMaterialCard({ name: material.name, meta, badge: badge(groupOf(material) === 'In progress' ? 'In progress' : statusOf(material)), onOpen: () => openMaterial(material) })

const nothing = (standard) =>
  text('sm-normal', 'secondary', `None of your materials use ${standard.code}. It appears here as soon as you add one.`)

const details = (standard, item) => {
  if (document.querySelector('dialog[open]')) return
  const { text: asks, facts, proof, change } = clauseDetails(standard, item)
  const panel = (title, ...content) => h('section', 'pt-panel', {}, text('sm-semibold', 'primary', title), ...content)
  const materials = materialsOf(standard)
  const issue = (material) => ['issues', 'analyzing', 'failed'].includes(material.stage) && material.gaps.find(({ clause }) => clause === item.clause)
  const dialog = drawer({
    title: `${item.clause} ${item.name}`,
    content: [
      panel('What the standard asks', text('sm-normal', 'primary', asks), lines(facts)),
      panel(
        'How to prove it',
        stack(3, ...proof.map((title, index) => createInfoLine({ title, icon: index ? 'document-text' : 'beaker' })))
      ),
      materials.length > 0 &&
        panel(
          'Your materials',
          ...materials.map((material) =>
            createMaterialCard({
              name: material.name,
              badge: badge(issue(material)?.reason || 'Passed', { style: 'outlined' }),
              onOpen: () => {
                dialog.close()
                go(`/materials/${material.id}/requirements`)
              }
            })
          )
        ),
      change && createAlert({ severity: 'info', title: 'Changes in the 2025 version', description: change, closable: false })
    ].filter(Boolean),
    left: [{ label: 'Open source file', leftIcon: 'arrow-top-right-on-square', onclick: openSource(standard) }],
    right: [{ label: 'Close', importance: 'outlined' }]
  })
  dialog.addEventListener('close', () => path().includes('/clause/') && go(`/standards/${standard.id}`))
}

const requirements = (standard, { index }) => {
  const items = clauses(standard)
  const materials = materialsOf(standard)
  if (index !== undefined && items[index]) setTimeout(() => details(standard, items[index]))
  return shell(
    standard,
    '',
    columns(
      createCard({
        content: dataTable({
          name: `clauses-${standard.id}`,
          title: 'Requirements',
          searchLabel: 'Search requirements or clauses',
          noun: 'requirements',
          perPage: 8,
          minWidth: 640,
          items: () => items,
          search: ({ clause, name, threshold, source }) => `${clause} ${name} ${threshold} ${source}`,
          filters: [
            { key: 'source', label: 'Proven by', options: ['Mill certificate', 'Test report', 'Specification', 'Drawings'], value: ({ source }) => source }
          ],
          columns: [
            { label: 'Clause', width: '80px' },
            { label: 'Requirement' },
            { label: 'Threshold', width: '200px' },
            { label: 'Usually proven by', width: '170px' }
          ],
          row: (item) => ({
            onOpen: () => go(`/standards/${standard.id}/clause/${item.index}`),
            cells: [item.clause, item.name, item.threshold, item.source]
          })
        })
      }),
      [
        createCard({
          title: 'Details',
          content: lines([
            ['Version in use', standard.version],
            ['Newest version', standard.newest ?? standard.version],
            ['Requirements', String(standard.total)],
            ['Monitoring', 'Last run today at 9:40']
          ])
        }),
        createCard({
          title: 'Your materials',
          action: materials.length ? { label: 'View all', rightIcon: 'arrow-right' } : undefined,
          onAction: () => go(`/standards/${standard.id}/materials`),
          content: materials.length ? stack(3, ...materials.slice(0, 3).map((material) => materialCard(material))) : nothing(standard)
        })
      ]
    )
  )
}

const affected = { 'wb-240': 3, 'heb-300': 2, 'ipe-200': 3 }

const versions = (standard) => {
  const materials = materialsOf(standard)
  const newer = standard.status === 'New version'
  const history = standard.versions ?? [[standard.version, 'In use']]
  const main = newer
    ? createCard({
        title: `${standard.full} → ${standard.code}:${standard.newest}`,
        content: createTable({
          caption: 'Changes between versions',
          minWidth: 660,
          columns: [
            { label: 'Clause', width: '80px' },
            { label: 'What' },
            { label: 'Change', width: '120px' },
            { label: '2019 → 2025', width: '220px' },
            { label: 'Affects', width: '120px' }
          ],
          rows: changes.map(({ clause, what, change, values, affects, index }) => ({
            onOpen: index === undefined ? undefined : () => go(`/standards/${standard.id}/clause/${index}`),
            cells: [clause, what, { type: 'badge', badge: badge(change) }, values, affects]
          }))
        })
      })
    : createCard({
        content: createEmptyState({
          title: standard.status === 'Under revision' ? 'A new version is on the way' : 'You use the newest version',
          description: 'SpecSure checks the publishers every day and shows the changes here as soon as a new version is out.',
          mascot: 'good'
        })
      })
  return shell(
    standard,
    '/versions',
    columns(
      main,
      [
        newer &&
          createCommunication({
            title: 'Nothing changes until you decide',
            description:
              'Your materials and certificates keep using the 2019 version. For a new submission, the version valid on the submission date applies.'
          }),
        newer &&
          createCard({
            title: 'Impact on your materials',
            content: stack(3, ...materials.map((material) => materialCard(material, `${affected[material.id] ?? 2} requirements`)))
          }),
        createCard({
          title: 'Versions',
          content: lines(history.map(([label, status]) => [label, status, { icon: 'clock' }]))
        })
      ].filter(Boolean)
    )
  )
}

const materialsTab = (standard) => {
  const materials = materialsOf(standard)
  const newer = standard.status === 'New version'
  return shell(
    standard,
    '/materials',
    columns(
      materials.length
        ? createCard({
            title: `Materials checked against ${standard.code}`,
            content: createTable({
              caption: 'Your materials',
              minWidth: 640,
              columns: [
                { label: 'Material' },
                { label: 'Version used', width: '120px' },
                { label: 'Status', width: '150px' },
                { label: newer ? 'Affected by 2025' : 'Requirements', width: '150px' }
              ],
              rows: materials.map((material) => ({
                onOpen: () => openMaterial(material),
                cells: [
                  { text: material.name, icon: 'cube' },
                  standard.version,
                  { type: 'badge', badge: badge(statusOf(material)) },
                  `${newer ? (affected[material.id] ?? 2) : standard.total} requirements`
                ]
              }))
            })
          })
        : createCard({ content: createEmptyState({ title: 'No materials use this standard', description: `Add a material and choose ${standard.code} to see it here.` }) }),
      newer
        ? createCommunication({ description: 'Your materials use the 2019 version. They stay on it until you decide to move to 2025.' })
        : createCommunication({ description: `Your materials use the ${standard.version} version. We tell you when a new one is published.` })
    )
  )
}

const withStandard = (render) => (params) => {
  const standard = findStandard(params.id)
  return standard ? render(standard, params) : notFound()
}

route('/standards', list)
route('/standards/:id', withStandard(requirements))
route('/standards/:id/clause/:index', withStandard(requirements))
route('/standards/:id/versions', withStandard(versions))
route('/standards/:id/materials', withStandard(materialsTab))

const listState = (label, account, tab, query = '') => ({
  label,
  active: () => state.account === account && (state.view.standardsTab ?? 'used') === tab && viewOf('standards').query === query,
  apply: () =>
    update({
      account,
      view: { ...state.view, standardsTab: tab, standardAlertClosed: false, standards: { query, chosen: {}, range: null, page: 1 } }
    })
})
states('/standards', () => [
  listState('Used by your materials', 'pro', 'used'),
  listState('All standards', 'pro', 'all'),
  listState('No results', 'pro', 'all', 'XYZ-9'),
  listState('Empty, no materials yet', 'new', 'used')
])
states('/standards/([^/]+)(?:/clause/\\d+|/versions|/materials)?', ([, id]) =>
  [
    ['Requirements', ''],
    ['Requirement details', '/clause/3'],
    ['Versions & changes', '/versions'],
    ['Your materials', '/materials']
  ].map(([label, target]) => ({
    label,
    active: () => path() === `/standards/${id}${target}`,
    apply: () => go(`/standards/${id}${target}`)
  }))
)
