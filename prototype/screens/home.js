import { createButton } from '../../src/components/button/button.js'
import { createCard, createCommunication, createKpiCard, createStatCard } from '../../src/components/card/card.js'
import { createDropzone } from '../../src/components/file/file.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createInput } from '../../src/components/input/input.js'
import { createMascot } from '../../src/components/mascot/mascot.js'
import { createObjectRow } from '../../src/components/material/material.js'
import { createNotification } from '../../src/components/notification/notification.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createNextStep, createSegmentedProgress } from '../../src/components/progress/progress.js'
import { createRequirement } from '../../src/components/task/task.js'
import { h } from '../../src/utils/dom.js'
import { ask } from '../app/chat.js'
import { go, route } from '../app/router.js'
import { columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { grow, row, setError, stack, text, toast, valueOf } from '../app/ui.js'
import { badge, tag } from '../data/badges.js'
import { homeNotifications } from '../data/notifications.js'

const lines = (items, icon) => stack(3, ...items.map(([title, value]) => createInfoLine({ title, value, icon: icon ?? null })))

const startMaterial = (draft) => {
  update({ draft })
  go('/materials/new/details')
}

const firstVisit = () => {
  const description = createInput({
    type: 'textarea',
    size: 'middle',
    placeholder: 'e.g. Welded I-beam from S355J2 steel plates, 240 mm high, for load-bearing building frames',
    label: '',
    'aria-label': 'What are you certifying?'
  })
  return page({
    breadcrumbs: [['Home']],
    askAi: 'How does SpecSure check my files?',
    content: [
      createPageHeading({ title: `Welcome to SpecSure, ${state.user.first}` }),
      columns(
        createCard({
          title: 'What are you certifying?',
          description:
            "Describe the material in a sentence or drop its technical specification. AI suggests the standard and the files you'll need.",
          content: [
            description,
            createDropzone({
              title: 'Or drop a technical specification',
              helper: 'AI reads it and fills in the material details for you. PDF, DWG, JPG or PNG.',
              button: 'Browse files',
              onBrowse: () => {
                startMaterial(null)
                toast('AI filled in the details from WB-240_technical-specification.pdf')
              },
              onFiles: () => startMaterial(null)
            }),
            row(
              3,
              createButton({
                label: 'Start',
                leftIcon: 'play',
                size: 'sm',
                onclick: () => {
                  if (!valueOf(description)) return setError(description, 'Describe the material or drop its technical specification.')
                  startMaterial(null)
                }
              }),
              createButton({
                label: 'Fill in the form instead',
                leftIcon: 'pencil-square',
                type: 'gray',
                importance: 'outlined',
                size: 'sm',
                onclick: () => startMaterial({ empty: true })
              })
            )
          ]
        }),
        [
          createCommunication({ title: 'Your files stay private', description: 'Certification bodies only see what you choose to submit.' }),
          createCard({
            title: 'How it works',
            description: 'From first file to certificate in one place.',
            content: stack(
              1,
              createNextStep({
                number: 1,
                title: 'Describe your material',
                description: 'AI suggests the standard and its requirements.',
                status: 'current'
              }),
              createNextStep({
                number: 2,
                title: 'Upload what you have',
                description: 'Specs, drawings, test reports. AI links each one to the requirement it proves.'
              }),
              createNextStep({
                number: 3,
                title: 'Fix the gaps, then submit',
                description: 'See what is missing before a certification body does.'
              })
            )
          }),
          createCard({
            title: 'Your Free plan',
            content: lines([
              ['Materials', '0 of 1'],
              ['Full AI analysis', '1 included'],
              ['Team members', 'Just you']
            ])
          })
        ]
      )
    ]
  })
}

const even = (options) => {
  const node = createCard(options)
  node.classList.add('pt-card--even')
  return node
}

const upgrade = () => go('/settings/plan')

const trialResult = () => {
  const requirement = (clause, name, reason, file, show) =>
    createRequirement({
      clause,
      name,
      badges: [{ ...badge(reason), style: 'outlined' }, tag(file, 'document-text')],
      onShowInFile: show && (() => go(`/materials/wb-240/requirements/${clause}`)),
      onAskAi: () => ask(`Why is ${clause} ${name} not passed?`, { label: `${clause} ${name}`, icon: 'clipboard-document-list' }),
      onToggle: () => go('/materials/wb-240/requirements')
    })
  const promo = createCard({
    title: 'Keep going with Pro',
    description: "You've used your free analysis. Pro lets you analyze again after every fix and add more materials.",
    content: [
      lines(
        [
          ['Re-run AI analysis after each fix'],
          ['Unlimited materials and monthly AI quota'],
          ['Ask AI with sources'],
          ['Certificate and standard monitoring']
        ],
        'solid/check-circle'
      ),
      row(
        3,
        createButton({ label: 'Upgrade to Pro', leftIcon: 'arrow-up-circle', size: 'sm', onclick: upgrade }),
        createButton({ label: 'Compare plans', leftIcon: 'squares-2x2', type: 'gray', importance: 'text', size: 'sm', onclick: upgrade })
      )
    ]
  })
  promo.classList.add('pt-promo')
  const breakdown = row(
    3,
    createStatCard({ value: 18, badge: { ...badge('Passed'), style: 'outlined' } }),
    createStatCard({ value: 1, badge: { ...badge('Conflict'), style: 'outlined' } }),
    createStatCard({ value: 1, badge: { ...badge('Insufficient'), style: 'outlined' } }),
    createStatCard({ value: 2, badge: { ...badge('No evidence'), style: 'outlined' } })
  )
  breakdown.classList.add('pt-fill')
  const end = row(2, createButton({ label: 'Open all results', rightIcon: 'arrow-right', size: 'sm', onclick: () => go('/materials/wb-240') }))
  end.classList.add('pt-row--end')
  return page({
    breadcrumbs: [['Home']],
    askAi: 'What needs my attention this week?',
    content: [
      createPageHeading({ title: 'Your first analysis is ready' }),
      columns(
        even({
          content: stack(
            3,
            row(
              4,
              createMascot({ type: 'success', size: 96 }),
              grow(
                stack(
                  1,
                  text('lg-semibold', 'primary', '18 of 22 requirements already passed'),
                  text(
                    'sm-normal',
                    'secondary',
                    'AI found 4 things a certification body would likely send back. Here are the first 3. Fix them now and save a review cycle.'
                  )
                )
              )
            ),
            createSegmentedProgress({ passed: 18, total: 22 }),
            breakdown,
            requirement('7.7', 'Dimensions and tolerances', 'Conflict', 'Drawing v3', true),
            requirement('8.2', 'Test lab accreditation', 'Insufficient', 'Impact test report', true),
            requirement('7.3', 'Impact energy KV at −20 °C', 'No evidence', 'Mill certificate'),
            end
          )
        }),
        [
          promo,
          createCard({
            title: 'On the Free plan you can still',
            content: lines([['See every issue with its source'], ['Upload corrected files'], ['Fix the issues one by one']], 'check')
          })
        ]
      )
    ]
  })
}

const kpis = (clear) => {
  const node = h(
    'div',
    'pt-kpis',
    {},
    ...[
      ['In progress', 'yellow', clear ? 3 : 4],
      ['Needs attention', 'red', clear ? 0 : 3],
      ['Ready to submit', 'yellow', clear ? 2 : 1],
      ['In certification', 'blue', clear ? 3 : 2],
      ['Certified', 'green', clear ? 4 : 2]
    ].map(([title, color, value]) =>
      createKpiCard({
        title,
        color,
        value,
        onOpen: () => {
          update({ view: { ...state.view, materialsTab: title } })
          go('/materials')
        }
      })
    )
  )
  return node
}

const certificate = (name, status, until, id) =>
  createObjectRow({
    name,
    icon: 'check-badge',
    badge: badge(status),
    meta: until,
    action: { icon: 'arrow-down-tray', label: `Download ${name} certificate`, onclick: () => toast('Certificate downloaded') },
    onOpen: () => go(`/materials/${id}`)
  })

const daily = () => {
  const clear = state.homeClear
  const attention = createCard({
    title: 'Needs your action',
    flush: !clear,
    content: clear
      ? createEmptyState({
          title: "You're all set",
          description: "No requirements to fix, no expiring certificates or open notifications. We'll let you know when something changes.",
          mascot: 'good'
        })
      : homeNotifications.map(({ target, button, ...item }) =>
          createNotification({ ...item, onOpen: () => go(target), button: { ...button, onclick: () => go(target) } })
        )
  })
  attention.classList.add(clear ? 'pt-card--center' : 'pt-card--rows')
  return page({
    breadcrumbs: [['Home']],
    askAi: clear ? 'Which certificates expire this year?' : 'What needs my attention this week?',
    content: [
      createPageHeading({ title: `Good morning, ${state.user.first}` }),
      kpis(clear),
      columns(
        attention,
        createCard({
          title: 'Certificates',
          content: [
            certificate('SP-08 Steel sheet pile', 'Expires in 30 days', 'Until Dec 20, 2026', 'sp-08'),
            certificate('AB-16 Anchor bolt set', 'Valid', 'Until Oct 2029', 'ab-16'),
            certificate('IPE-200 Rolled beam', 'Valid', 'Until Jun 2028', 'ipe-200')
          ]
        })
      )
    ]
  })
}

route('/home', () => ({ new: firstVisit, trial: trialResult, pro: daily })[state.account]())

const variant = (label, account, homeClear = false) => ({
  label,
  active: () => state.account === account && state.homeClear === homeClear,
  apply: () => update({ account, homeClear })
})
states('/home', () => [
  variant('Needs your action', 'pro'),
  variant('All clear', 'pro', true),
  variant('First visit, no materials', 'new'),
  variant('First analysis ready', 'trial')
])
