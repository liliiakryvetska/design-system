import { createCard, createCommunication } from '../../src/components/card/card.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createDropzone, createFileRow } from '../../src/components/file/file.js'
import { createMaterialRow } from '../../src/components/material/material.js'
import { createNotification } from '../../src/components/notification/notification.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createPagination, createTable } from '../../src/components/table/table.js'
import { createTabs } from '../../src/components/tabs/tabs.js'
import { dataTable, viewOf } from '../app/data-table.js'
import { find, log, patch } from '../app/materials.js'
import { go, refresh, route } from '../app/router.js'
import { columns, openNotifications, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { cancelButton, modal, stack, toast, toastWithUndo, uploadTimer, withMenu } from '../app/ui.js'
import { badge } from '../data/badges.js'
import { notificationBadges, notifications as sampleNotifications } from '../data/notifications.js'
import { randomFile } from '../data/pool.js'
import { changes } from '../data/standards.js'
import { lines } from './parts.js'

const me = () => `${state.user.first} ${state.user.last}`

const resolve = (item, verb, message, options) => {
  const before = state.notifications
  update({
    homeClear: false,
    notifications: {
      open: before.open.filter(({ id }) => id !== item.id),
      resolved: [{ ...item, severity: 'info', button: undefined, back: item, time: `${verb} by ${me()}, Nov 21`, date: '2026-11-21' }, ...before.resolved]
    }
  })
  refresh()
  toastWithUndo(
    message,
    () => {
      update({ notifications: before })
      refresh()
    },
    options
  )
}

const reopen = (item) => {
  const { open, resolved } = state.notifications
  const original = item.back ?? { ...item, severity: 'warning', time: 'Today', date: '2026-11-21' }
  update({ notifications: { open: [original, ...open], resolved: resolved.filter(({ id }) => id !== item.id) } })
  refresh()
  toast('Notification reopened', { description: 'It is in the Open tab again.' })
}

const newerReport = (item) => {
  let file
  let stop
  const box = stack(3)
  const show = (options) =>
    box.replaceChildren(
      createFileRow({
        name: file.name,
        meta: file.meta,
        ...options,
        onCancel: () => {
          stop()
          box.replaceChildren()
        }
      })
    )
  const save = (disabled) => {
    dialog.querySelector('.ss-modal__actions--right .ss-button--filled').disabled = disabled
  }
  const upload = () => {
    stop?.()
    save(true)
    file = randomFile([], 'Test report')
    show({ status: 'uploading', progress: 8 })
    stop = uploadTimer(
      (progress) => show({ status: 'uploading', progress }),
      () => {
        show({})
        save(false)
      }
    )
  }
  const dialog = modal({
    title: 'Upload newer report',
    description: 'It replaces the old test report for 2 requirements of RHS-120 Hollow section.',
    content: [createDropzone({ helper: 'PDF, JPG or PNG, up to 200 MB', onBrowse: upload, onFiles: upload }), box],
    right: [
      cancelButton(),
      {
        label: 'Use this report',
        disabled: true,
        onclick: (button, node) => {
          node.close()
          if (find('rhs-120')) {
            patch('rhs-120', ({ files }) => ({ files: [...files, { name: file.name, meta: file.meta }] }))
            log('rhs-120', `Uploaded ${file.name}`)
          }
          resolve(item, 'Resolved', 'Newer report uploaded', { description: 'The notification moved to Resolved.' })
        }
      }
    ]
  })
  dialog.addEventListener('close', () => stop?.())
}

const act = (item) => (item.id === 'evidence' ? newerReport(item) : go(item.target))

const notificationRow = (item) => {
  const open = state.notifications.open.some(({ id }) => id === item.id)
  return withMenu(
    createNotification({
      severity: item.severity,
      title: item.title,
      description: item.description,
      badges: notificationBadges(item),
      time: item.time,
      button: open && item.button ? { ...item.button, onclick: () => act(item) } : undefined,
      menu: {},
      onOpen: () => go(item.target)
    }),
    [
      { label: 'Open details', icon: 'arrow-right', onSelect: () => go(item.target) },
      open
        ? { label: 'Mark as resolved', icon: 'check-circle', onSelect: () => resolve(item, 'Resolved', 'Marked as resolved. Moved to Resolved.') }
        : { label: 'Move back to open', icon: 'arrow-uturn-left', onSelect: () => reopen(item) }
    ]
  )
}

const watches = () =>
  createCard({
    title: 'What SpecSure watches',
    description: 'Checked every day. You get a notification only when something affects your materials.',
    content: lines([
      ['Standards', '5 versions in use', { icon: 'book-open' }],
      ['Certificates', '6, expiry reminder at 60 days', { icon: 'document-check' }],
      ['Evidence', '48 files, validity periods', { icon: 'document-text' }],
      ['Last check', 'Today, 06:00', { icon: 'clock' }]
    ])
  })

const tabs = [
  ['open', 'Open', 'Open notifications'],
  ['resolved', 'Resolved', 'Resolved notifications'],
  ['all', 'All', 'All notifications']
]

const list = () => {
  const open = openNotifications()
  const resolved = state.account === 'pro' ? state.notifications.resolved : []
  const groups = { open, resolved, all: [...open, ...resolved] }
  const tab = state.view.notificationsTab ?? 'open'
  const items = groups[tab]
  const empty = createCard({
    content: createEmptyState({
      title: "You're all caught up",
      description: 'No notifications need a decision right now. We check standards, certificates and evidence every day.'
    })
  })
  empty.classList.add('pt-card--center')
  return page({
    breadcrumbs: [['Notifications']],
    askAi: tab === 'open' && open.length ? 'Which notifications need action first?' : 'What did I resolve last month?',
    content: [
      createPageHeading({
        title: 'Notifications',
        secondary: { label: 'Notification settings', leftIcon: 'cog-6-tooth', onclick: () => go('/settings/profile') }
      }),
      createTabs({
        label: 'Notifications',
        items: tabs.map(([key, label]) => ({ label, badge: String(groups[key].length), selected: key === tab })),
        onChange: (index) => {
          viewOf('notifications').page = 1
          update({ view: { ...state.view, notificationsTab: tabs[index][0] } })
          refresh()
        }
      }),
      columns(
        items.length
          ? dataTable({
              name: 'notifications',
              title: tabs.find(([key]) => key === tab)[2],
              searchLabel: 'Search notifications',
              noun: 'notifications',
              perPage: 6,
              gap: 3,
              items: () => items,
              search: ({ title, description, material, type, time }) => [title, description, material, type, time].join(' '),
              filters: [
                { key: 'type', label: 'Type', options: ['Certificate', 'Standard update', 'Evidence'], value: ({ type }) => type },
                {
                  key: 'material',
                  label: 'Material',
                  options: [...new Set(items.map(({ material }) => material.replace(/ \+\d$/, '')))],
                  value: ({ material }) => material.replace(/ \+\d$/, '')
                }
              ],
              date: { label: 'Date', value: ({ date }) => date },
              render: (found, pagination) => {
                const card = createCard({ flush: true, content: found.map(notificationRow) })
                if (pagination) card.append(createPagination(pagination))
                return card
              }
            })
          : empty,
        watches(),
        360
      )
    ]
  })
}

const notes = {
  'wb-240': 'In progress, 22 requirements',
  'heb-300': 'In progress, 22 requirements',
  'ipe-200': 'Certified, CB-2025-0311 valid until Mar 2028'
}

const standardUpdate = () => {
  const item = state.notifications.open.find(({ id }) => id === 'standard')
  const checked = state.view.checkedMaterials ?? []
  const materials = ['wb-240', 'heb-300', 'ipe-200'].map(find).filter((material) => material && !material.archived)
  return page({
    breadcrumbs: [['Notifications', '/notifications'], ['EN 10025-2 update']],
    askAi: 'How does this update affect my materials?',
    content: [
      createPageHeading({
        title: 'EN 10025-2 has been updated',
        status: badge(item ? 'Review needed' : 'Reviewed'),
        description: 'Version 2025 published Oct 14, 2026, detected by SpecSure monitoring on Nov 18, 2026',
        secondary: item && {
          label: 'Mark as reviewed',
          leftIcon: 'check-circle',
          onclick: () => {
            resolve(item, 'Reviewed', 'Marked as reviewed. Moved to Resolved.')
          }
        }
      }),
      columns(
        [
          createCard({
            title: 'Materials that use EN 10025-2',
            content: stack(
              3,
              ...materials.map(({ id, name }) =>
                createMaterialRow({
                  name,
                  meta: notes[id],
                  badge: badge(checked.includes(id) ? 'Reviewed' : 'Not checked yet'),
                  onOpen: () => {
                    update({ view: { ...state.view, checkedMaterials: [...new Set([...checked, id])] } })
                    go(`/materials/${id}/requirements`)
                  }
                })
              )
            )
          }),
          createCard({
            title: 'Changed requirements',
            content: createTable({
              caption: 'Changed requirements',
              minWidth: 680,
              columns: [
                { label: 'Clause', width: '80px' },
                { label: 'Requirement' },
                { label: 'Change', width: '210px' },
                { label: 'Where you use it', width: '150px' }
              ],
              rows: changes.map(({ clause, name, values, index }) => ({
                onOpen: index === undefined ? undefined : () => go(`/standards/en-10025-2/clause/${index}`),
                cells: [clause, name, values, index === undefined ? 'Not used' : '3 places']
              })),
              pagination: { page: 1, perPage: 5, total: 5, noun: 'changed requirements' }
            })
          })
        ],
        [
          createCommunication({
            title: 'How to read this summary',
            description:
              'AI summarized what changed. Check the clauses in the source file before you act. Nothing goes to a certification body until you confirm.'
          }),
          createCard({
            title: 'Details',
            content: lines([
              ['Notification type', 'Standard update'],
              ['Your version', 'EN 10025-2:2019'],
              ['New version', 'EN 10025-2:2025'],
              ['Certificates affected', '1, stays valid'],
              ['Detected', 'Nov 18, 2026']
            ])
          })
        ],
        360
      )
    ]
  })
}

route('/notifications', list)
route('/notifications/en-10025-2', standardUpdate)

const listState = (label, tab, clear = false) => ({
  label,
  active: () => state.account === 'pro' && state.homeClear === clear && (state.view.notificationsTab ?? 'open') === tab,
  apply: () =>
    update({
      account: 'pro',
      homeClear: clear,
      notifications: state.notifications.open.length ? state.notifications : sampleNotifications(),
      view: { ...state.view, notificationsTab: tab, notifications: { query: '', chosen: {}, range: null, page: 1 } }
    })
})
states('/notifications', () => [
  listState('Open', 'open'),
  listState('Resolved', 'resolved'),
  listState('All', 'all'),
  listState('All caught up', 'open', true)
])
states('/notifications/en-10025-2', () => {
  const needed = () => state.notifications.open.some(({ id }) => id === 'standard')
  return [
    { label: 'Review needed', active: needed, apply: () => update({ notifications: sampleNotifications() }) },
    {
      label: 'Reviewed',
      active: () => !needed(),
      apply: () => {
        const { open, resolved } = sampleNotifications()
        const item = open.find(({ id }) => id === 'standard')
        update({
          notifications: {
            open: open.filter(({ id }) => id !== 'standard'),
            resolved: [{ ...item, severity: 'info', button: undefined, back: item, time: `Reviewed by ${me()}, Nov 21` }, ...resolved]
          }
        })
      }
    }
  ]
})
