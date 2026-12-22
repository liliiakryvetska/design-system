import { createAlert } from '../../src/components/alert/alert.js'
import { createButton } from '../../src/components/button/button.js'
import { createCard, createStatCard } from '../../src/components/card/card.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createActivity, createFileRow } from '../../src/components/file/file.js'
import { createInput } from '../../src/components/input/input.js'
import { createMascot } from '../../src/components/mascot/mascot.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createSquarePattern } from '../../src/components/pattern/pattern.js'
import { createHistory, createNextStep, createSegmentedProgress } from '../../src/components/progress/progress.js'
import { createTabs } from '../../src/components/tabs/tabs.js'
import { h, icon } from '../../src/utils/dom.js'
import { dataTable } from '../app/data-table.js'
import {
  analyzeAgain,
  archive,
  certificateOf,
  find,
  inReview,
  isCertified,
  isReady,
  isRenewal,
  log,
  patch,
  removeMaterial,
  resubmit,
  runAnalysis,
  standardOf,
  startRenewal,
  statusOf,
  submitAnyway,
  withdraw
} from '../app/materials.js'
import { go, refresh, route } from '../app/router.js'
import { columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { cancelButton, confirm, modal, selectInput, setError, stack, text, toast, valueOf, withMenu } from '../app/ui.js'
import { activityOf } from '../data/activity.js'
import { badge } from '../data/badges.js'
import { firstFiles, fixedFiles, materials as sampleMaterials } from '../data/materials.js'
import { copy, inviteDialog, shareDialog } from './dialogs.js'
import { fillCard, infoGrid, lines, paragraph } from './parts.js'
import { requirementsTab } from './requirements.js'
import { notFound } from './system.js'

const sections = [
  ['Overview', ''],
  ['Requirements & files', '/requirements'],
  ['Certification', '/certification'],
  ['Activity', '/activity']
]

const questions = {
  analysis: 'What is the AI checking right now?',
  overview: 'Why did clause 7.7 fail?',
  requirements: 'Which file proves clause 7.3?',
  activity: 'Who changed this material last?'
}

const question = (material, tab) => {
  if (questions[tab] && (tab !== 'overview' || material.stage === 'issues')) return questions[tab]
  if (material.stage === 'passed') return 'Is this material ready to submit?'
  if (material.stage === 'withdrawn') return 'Can I submit this material again?'
  if (['changes', 'resubmitted'].includes(material.stage)) return 'What did the reviewer ask to fix?'
  if (isCertified(material)) return 'When should I start the renewal?'
  return material.stage === 'issues' ? 'Is this material ready to submit?' : 'When will the review finish?'
}

const submitRenewal = (material) =>
  confirm({
    title: 'Submit the renewal?',
    description: `${material.body} reviews the same scope again. The fee is charged now.`,
    confirmLabel: 'Submit renewal',
    onConfirm: () => {
      patch(material.id, { stage: 'renew-review', note: undefined, updated: 'Just now' })
      log(material.id, 'Submitted the renewal')
      go(`/materials/${material.id}`)
      refresh()
      toast(`Renewal submitted to ${material.body}.`)
    }
  })

const download = (name) => () => toast(`${name} downloaded`)

const primaryAction = (material, tab) => {
  const { stage, id } = material
  const review = { label: 'Review requirements', leftIcon: 'clipboard-document-list', onclick: () => go(`/materials/${id}/requirements`) }
  const submit = { label: 'Submit material', leftIcon: 'paper-airplane', onclick: () => go(`/materials/${id}/submit`) }
  const again = { label: 'Analyze again', leftIcon: 'arrow-path', onclick: () => analyzeAgain(material) }
  const other = tab === 'requirements' ? undefined : review
  return {
    issues: isReady(material) ? again : other,
    passed: submit,
    withdrawn: submit,
    changes: isReady(material) ? { label: 'Resubmit', leftIcon: 'paper-airplane', onclick: () => resubmit(material) } : other,
    certified: tab === 'certification' ? undefined : { label: 'Download certificate', leftIcon: 'arrow-down-tray', onclick: download('Certificate') },
    soon: { label: 'Download certificate', leftIcon: 'arrow-down-tray', onclick: download('Certificate') },
    renewed: { label: 'Download certificate', leftIcon: 'arrow-down-tray', onclick: download('Certificate') },
    'renew-review': { label: 'Download certificate', leftIcon: 'arrow-down-tray', onclick: download('Certificate') },
    expiring: { label: 'Start renewal', leftIcon: 'arrow-path', onclick: () => startRenewal(material) },
    'renew-check': { ...again, leftIcon: 'document-check' },
    'renew-ready': { label: 'Submit renewal', leftIcon: 'paper-airplane', onclick: () => submitRenewal(material) }
  }[stage]
}

const menuItems = (material) => {
  const { stage } = material
  const review = inReview(material)
  return [
    stage === 'issues' && { label: 'Submit anyway', icon: 'paper-airplane', onSelect: () => submitAnyway(material) },
    ['certified', 'soon', 'expiring', 'renewed'].includes(stage) && { label: 'Start renewal', icon: 'arrow-path', onSelect: () => startRenewal(material) },
    { label: 'Invite team member', icon: 'user-plus', onSelect: () => inviteDialog({ material }) },
    (review || stage === 'changes') &&
      stage !== 'renew-review' && { label: 'Withdraw certification', icon: 'archive-box', type: 'destructive', onSelect: () => withdraw(material) },
    !review && stage !== 'changes' && { label: 'Archive material', icon: 'archive-box', onSelect: () => archive(material) },
    !review &&
      stage !== 'changes' &&
      !isCertified(material) &&
      state.role === 'Org Admin' && { label: 'Delete material', icon: 'trash', type: 'destructive', onSelect: () => removeMaterial(material) }
  ]
}

const heading = (material, tab) => {
  const primary = primaryAction(material, tab)
  const both = ['renew-check', 'renew-ready'].includes(material.stage) && tab !== 'certification'
  const single = material.stage === 'renew-review' && Boolean(primary)
  return withMenu(
    createPageHeading({
      title: material.name,
      status: badge(statusOf(material)),
      standard: standardOf(material),
      secondary: both || single ? { label: 'Download certificate', leftIcon: 'arrow-down-tray', onclick: download('Certificate') } : undefined,
      primary: single ? undefined : primary,
      more: {}
    }),
    menuItems(material)
  )
}

const workspace = (material, tab, content) => {
  const count = material.stage === 'issues' ? material.gaps.length : isRenewal(material) ? material.total : undefined
  return page({
    breadcrumbs: [['Materials', '/materials'], [material.name]],
    askAi: question(material, tab),
    content: [
      heading(material, tab),
      createTabs({
        label: 'Material sections',
        items: sections.map(([label, target], index) => ({
          label,
          badge: index === 1 && count ? String(count) : undefined,
          selected: (target.slice(1) || 'overview') === tab
        })),
        onChange: (index) => go(`/materials/${material.id}${sections[index][1]}`)
      }),
      content
    ]
  })
}

const editDetails = (material) => {
  const name = createInput({ size: 'middle', label: 'Material name', value: material.name })
  const code = createInput({ size: 'middle', label: 'Product code', value: material.code })
  const families = ['Structural steel beams', 'Structural components', 'Hollow sections', 'Steel sheet piles', 'Fasteners']
  const family = selectInput({ size: 'middle', label: 'Product family', value: material.family, options: families })
  const owner = selectInput({ size: 'middle', label: 'Owner', value: material.owner, options: ['Emily Carter', 'Tom Greaver', 'Rachel Moore', 'Jake Miller'] })
  modal({
    title: 'Edit details',
    content: [name, code, family, owner],
    right: [
      cancelButton(),
      {
        label: 'Save changes',
        onclick: (button, dialog) => {
          if (!valueOf(name)) return setError(name, 'Enter a material name.')
          if (!valueOf(code)) return setError(code, 'Enter a product code.')
          patch(material.id, {
            name: valueOf(name),
            code: valueOf(code),
            family: valueOf(family),
            familyNote: valueOf(family).toLowerCase(),
            owner: valueOf(owner),
            listOwner: undefined
          })
          log(material.id, 'Changed the material details')
          dialog.close()
          refresh()
          toast('Changes saved')
        }
      }
    ]
  })
}

const detailsSide = (material) => [
  createCard({
    title: 'Details',
    action: { label: 'Edit', rightIcon: 'arrow-right' },
    onAction: () => editDetails(material),
    content: lines([
      ['Standard', standardOf(material)],
      ['Product code', material.code, { copy: true }],
      ['Product family', material.family],
      ['Owner', material.owner],
      ['Created', material.created]
    ])
  }),
  createCard({
    title: 'Work with colleagues',
    description: 'Invite a technical contributor or send a one-time upload link to your lab. They can upload, but not submit.',
    content: h(
      'div',
      'pt-row',
      {},
      createButton({
        label: 'Invite contributor',
        leftIcon: 'user-plus',
        type: 'gray',
        importance: 'outlined',
        size: 'sm',
        onclick: () => inviteDialog({ material })
      })
    )
  })
]

const stepList = (steps) =>
  stack(1, ...steps.map(([status, title, description, button], index) => createNextStep({ number: index + 1, status, title, description, button })))

const progressCard = (material, passed) => {
  const { total, gaps } = material
  const count = (reason) => (passed ? 0 : gaps.filter((gap) => gap.reason === reason).length)
  const good = passed ? total : total - gaps.length
  const stat = (label, value) => createStatCard({ value, badge: { ...badge(label), style: 'outlined' } })
  const breakdown = h(
    'div',
    'pt-row pt-gap-3 pt-fill pt-stats',
    {},
    stat('Passed', good),
    stat('Conflict', count('Conflict')),
    stat('Insufficient', count('Insufficient')),
    stat('No evidence', count('No evidence'))
  )
  return createCard({
    title: 'Readiness',
    description: passed ? `All ${total} requirements passed. You can submit the material.` : `Keep going. ${good} of ${total} requirements already passed.`,
    content: stack(2, createSegmentedProgress({ passed: good, total }), breakdown)
  })
}

const readiness = (material) => {
  const passed = material.stage === 'passed'
  const ready = isReady(material)
  const action = primaryAction(material, 'overview')
  const files = passed && material.analyses > 1 ? material.files.length + 2 : material.files.length
  return [
    progressCard(material, passed),
    createCard({
      title: 'Next steps',
      description: 'Do them in order. Each one unlocks the next.',
      content: stepList([
        ['completed', 'Describe the material', `${material.code}, ${material.familyNote}`],
        ['completed', 'Confirm the standard', `${standardOf(material)}, ${material.total} requirements`],
        ['completed', 'Upload files', `${files} files analyzed`],
        passed
          ? [
              'completed',
              'Resolve the issues AI found',
              `All ${material.total} requirements passed after ${material.analyses} ${material.analyses === 1 ? 'analysis' : 'analyses'}.`
            ]
          : [
              'current',
              'Resolve the issues AI found',
              ready
                ? 'You marked all requirements as done and uploaded the files. Analyze again to check them.'
                : 'Fix what AI found in your files, then analyze again. Repeat until every requirement passes.',
              action
            ],
        [
          passed ? 'current' : 'upcoming',
          'Submit material',
          'Choose a certification body, preview the package and submit.',
          passed ? action : undefined
        ]
      ])
    })
  ]
}

const shortDate = (value) => value.replace(/, \d{4}$/, '')
const bodyName = ({ body }) => body.split(' ')[0]

const caseFacts = (material) => {
  const { stage } = material
  const status = { changes: 'Changes requested', withdrawn: 'Withdrawn' }[stage] ?? (isCertified(material) ? 'Approved' : 'In review')
  const second = ['resubmitted', 'decision'].includes(stage) || (isCertified(material) && !isRenewal(material) && !material.validUntil)
  const last = {
    review: ['Expected decision', 'Early January 2027'],
    changes: ['Respond by', 'Jan 12, 2027'],
    resubmitted: ['Expected decision', 'Late January 2027'],
    decision: ['Expected decision', 'By Jan 15, 2027'],
    withdrawn: ['Withdrawn', 'Dec 2, 2026']
  }[stage] ?? ['Decision', certificateOf(material).letterDate]
  return { status: ['Status', '', { badge: badge(status) }], cycles: ['Review cycles', `${second ? 2 : 1} of 2 included`], last }
}

const certificationSteps = (material) => {
  const { stage, submitted } = material
  const short = bodyName(material)
  const decision = ['Decision', `A different person at ${short} decides.`]
  const certificate = ['upcoming', 'Certificate', 'Issued in SpecSure. Monitoring starts on its own.']
  const sent = ['completed', 'Submit material', `Submitted on ${shortDate(submitted)}.`]
  if (stage === 'withdrawn')
    return [
      [
        'current',
        'Submit material',
        'The case was withdrawn on Dec 2. Submit the material again when you are ready.',
        primaryAction(material, 'overview')
      ],
      ['upcoming', 'Review', 'The certification body checks your files.'],
      ['upcoming', 'Decision', 'A different person at the certification body decides.'],
      certificate
    ]
  if (stage === 'review')
    return [sent, ['current', 'Review', `${short} checks your files. You get a notification if they ask for changes.`], ['upcoming', ...decision], certificate]
  const ready = isReady(material)
  const later = ['resubmitted', 'decision'].includes(stage)
  const decided = stage === 'decision'
  return [
    sent,
    ['completed', 'Review', 'Done. 2 changes requested.'],
    later || ready
      ? ['completed', 'Fix issues', 'Both changes are fixed.']
      : ['current', 'Fix issues', 'Fix only what the reviewer asked for.', primaryAction(material, 'overview')],
    later
      ? ['completed', 'Resubmit', 'Resubmitted on Dec 18.']
      : [ready ? 'current' : 'upcoming', 'Resubmit', `Send the fixed files back to ${short}.`, ready ? primaryAction(material, 'overview') : undefined],
    decided
      ? ['completed', 'Second review', 'Done on Jan 8. No new changes.']
      : later
        ? ['current', 'Second review', `${short} checks only what changed.`]
        : ['upcoming', 'Second review', 'Included in the fee. A third cycle costs €600.'],
    [decided ? 'current' : 'upcoming', ...decision],
    certificate
  ]
}

const certification = (material) => {
  const { status, cycles, last } = caseFacts(material)
  return [
    createCard({
      title: 'Certification summary',
      content: infoGrid([
        status,
        ['Case number', material.caseNumber],
        ['Certification body', material.body],
        ['Submitted', material.submitted],
        cycles,
        last
      ])
    }),
    createCard({ title: 'Next steps', content: stepList(certificationSteps(material)) })
  ]
}

const share = (material) => ({ onShare: () => shareDialog(material) })
const downloadAction = (label, name) => ({ icon: 'arrow-down-tray', label, onclick: download(name) })

const certificateFile = (material) => {
  const name = `${certificateOf(material).number}_certificate.pdf`
  return createFileRow({ name, meta: 'Certificate, PDF, 2 pages', badge: null, ...share(material), actions: [downloadAction('Download certificate', name)] })
}

const certificateCard = (material) => {
  const { number, until, monitoring } = certificateOf(material)
  return createCard({
    title: 'Certificate',
    content: [
      certificateFile(material),
      infoGrid([
        ['Monitoring', '', { badge: badge(monitoring) }],
        ['Valid until', ['expiring', 'renew-check', 'renew-ready', 'renew-review'].includes(material.stage) ? toned('error', until) : until],
        ['Certificate number', number]
      ])
    ]
  })
}

const certificateAlert = (material) => {
  const { until, left, monitoring } = certificateOf(material)
  const alert = (severity, title, description) => createAlert({ severity, title, description, closable: false })
  const { stage, body } = material
  if (stage === 'soon')
    return alert(
      'warning',
      `Your certificate expires ${left}`,
      'Start planning the renewal. Check if the standard or your files changed since the last review.'
    )
  if (stage === 'expiring') return alert('error', `Your certificate expires ${left}`, 'Start the renewal now so the material stays certified.')
  if (['renew-check', 'renew-ready'].includes(stage))
    return monitoring === 'Valid'
      ? alert('info', `Certificate is valid until ${until}`, `Renewal usually takes 4 to 6 weeks with ${body}. The current certificate stays valid.`)
      : alert('error', `Certificate expires ${left}, on ${until}`, `Renewal usually takes 4 to 6 weeks with ${body}. Start now to avoid a gap in certification.`)
  if (stage === 'renew-review')
    return alert('info', 'Renewal is in review', `Submitted to ${body} on Dec 4, 2026. Your current certificate stays valid until ${until}.`)
  if (stage === 'renewed') return alert('success', 'Certificate renewed', `The new certificate is valid until ${until}. Monitoring continues automatically.`)
  return null
}

const renewalSteps = (material) => {
  const { stage, total, body } = material
  const at = ['renew-check', 'renew-ready', 'renew-review'].indexOf(stage)
  const action = primaryAction(material, 'overview')
  const status = (index) => (index < at ? 'completed' : index === at ? 'current' : 'upcoming')
  const checked = `All ${total} requirements are still supported. Checked`
  return createCard({
    title: 'Next steps',
    content: stepList([
      [
        status(0),
        'Analyze your files again',
        [`AI checks that all ${total} requirements are still supported by valid files.`, `${checked} today at 10:12.`, `${checked} on Dec 3, 2026.`][at],
        at === 0 ? action : undefined
      ],
      [
        status(1),
        'Submit renewal',
        at === 2 ? `Submitted to ${body} on Dec 4, 2026.` : `Review the package and the fee from ${body}, then submit.`,
        at === 1 ? action : undefined
      ],
      [
        status(2),
        'New certificate issued',
        at === 2 ? `${body} is reviewing the package. This usually takes 4 to 6 weeks.` : 'Valid for 3 years. Monitoring continues automatically.'
      ]
    ])
  })
}

const certified = (material) => [
  certificateAlert(material),
  certificateCard(material),
  isRenewal(material) && material.stage !== 'renewed' && renewalSteps(material)
]

const overview = (material) => {
  const main = ['issues', 'passed'].includes(material.stage) ? readiness(material) : isCertified(material) ? certified(material) : certification(material)
  return workspace(material, 'overview', columns(main.filter(Boolean), detailsSide(material)))
}

const activityLog = (material, step) => {
  const [spec, drawing, report, mill] = material.files.map(({ name }) => name)
  const list = [
    ['done', 'Opened the files and sorted them by type', undefined, '34s'],
    ['done', 'Read all pages in', spec, '26s'],
    ['done', 'Linked 9 requirements to evidence in', 'Technical specification', '18s'],
    ['warning', 'Found a thickness conflict in', 'Drawing v3', '12s'],
    ['running', 'Reading', report ?? drawing ?? spec, 'now']
  ]
  if (step >= 3)
    list.splice(4, 1, ['done', 'Linked 6 requirements to evidence in', report, '4s'], ['running', 'Reading', mill ?? report, 'now'])
  if (step < 2) list.splice(2, 3, ['running', 'Reading', material.files[step]?.name, 'now'])
  return list.filter(([, , file], index) => index === 0 || file).reverse()
}

const analysisSide = (material, step, failed) => {
  const bad = failed ? material.files.findIndex(({ name }) => name === (material.failedFile ?? 'Lab_test-report_2026-10.pdf')) : -1
  const rows = material.files.map((file, index) => {
    if (index === bad) return createFileRow({ name: file.name, meta: 'Protected with a password', status: 'error' })
    const label = index < step ? 'Analyzed' : failed ? 'Not analyzed' : index === step ? 'Reading' : 'In queue'
    return createFileRow({ name: file.name, meta: file.meta, badge: badge(label) })
  })
  const files = createCard({ title: `Files (${Math.min(step, material.files.length)}/${material.files.length})`, content: stack(3, ...rows) })
  return [
    stack(
      3,
      files,
      (() => {
        const note = text('xs-normal', 'tertiary', 'AI can make mistakes. Review it yourself before sending it for certification.')
        note.classList.add('pt-center')
        return note
      })()
    )
  ]
}

const analysisPage = (material, card, side) =>
  page({
    breadcrumbs: [['Materials', '/materials'], [material.name]],
    askAi: questions.analysis,
    content: [
      createPageHeading({ title: material.name, status: badge(statusOf(material)), standard: standardOf(material) }),
      columns(card, side)
    ]
  })

const analysis = (material) => {
  const { step = 2, running = false } = material.analysis ?? {}
  if (running) runAnalysis(material.id)
  let expanded = Boolean(state.view.allActivity)
  const items = activityLog(material, step)
  const list = stack(3)
  const toggle = h('div', 'pt-row')
  const draw = () => {
    list.replaceChildren(...items.slice(0, expanded ? items.length : 3).map(([status, action, file, time]) => createActivity({ status, action, file, time })))
    toggle.replaceChildren(
      createButton({
        label: expanded ? 'Show less' : 'Show all activity',
        rightIcon: expanded ? 'chevron-up' : 'chevron-down',
        type: 'gray',
        importance: 'text',
        size: 'sm',
        onclick: () => {
          expanded = !expanded
          state.view.allActivity = expanded
          draw()
        }
      })
    )
  }
  draw()
  const title = text('3xl-semibold', 'primary', "We're checking your files")
  const note = text(
    'sm-normal',
    'secondary',
    'This takes about 3 minutes. You can leave this page and we will notify you when the analysis is ready.'
  )
  const message = stack(3, title, note)
  message.classList.add('pt-center', 'pt-analysis')
  const activity = stack(3, list, toggle)
  activity.classList.add('pt-analysis')
  const card = fillCard(h('div', 'pt-scan', {}, createSquarePattern(), createMascot({ type: 'reading', size: 120 })), message, activity)
  card.classList.add('pt-card--analysis')
  return analysisPage(material, card, analysisSide(material, step))
}

const failedCard = (content) => {
  const node = fillCard(content)
  node.classList.add('pt-card--high')
  return node
}

const analysisFailed = (material) => {
  const file = material.failedFile ?? 'Lab_test-report_2026-10.pdf'
  const resume = (files, message) => {
    patch(material.id, { stage: 'analyzing', files, failedFile: undefined, analysis: { step: 2, kind: material.analysis?.kind ?? 'first', running: true } })
    refresh()
    toast(message)
  }
  return analysisPage(
    material,
    failedCard(
      createEmptyState({
        title: "We couldn't finish the analysis",
        description: `${file} is protected with a password, so we can't read it. Replace the file or analyze without it. This analysis didn't use your AI credits.`,
        mascot: 'error',
        wide: true,
        actions: [
          createButton({
            label: 'Replace file',
            leftIcon: 'arrow-up-tray',
            size: 'sm',
            onclick: () =>
              resume(
                material.files.map((item) => (item.name === file ? { name: 'Lab_test-report_2026-11.pdf', meta: 'Test report, 8 pages' } : item)),
                'File replaced. AI analysis started.'
              )
          }),
          createButton({
            label: 'Analyze without it',
            importance: 'outlined',
            size: 'sm',
            onclick: () => resume(material.files.filter(({ name }) => name !== file), `AI analysis started without ${file}.`)
          })
        ]
      })
    ),
    analysisSide(material, 2, true)
  )
}

const toned = (tone, value) => h('span', `pt-tone-${tone}`, {}, value)

const certificationTab = (material) => {
  const { stage } = material
  if (['issues', 'passed'].includes(stage))
    return workspace(
      material,
      'certification',
      columns(
        createCard({
          content: createEmptyState({
            wide: true,
          title: 'No certification yet',
            description: 'Submit the material to start a certification. The case details, history and certificate will show here.'
          })
        }),
        []
      )
    )
  const certificateData = certificateOf(material)
  const { status, cycles, last } = caseFacts(material)
  const { body, submitted } = material
  const renewal = isRenewal(material)
  const changed = ['Submitted to ' + body, submitted]
  const events =
    renewal || material.validUntil
      ? [
          [`Submitted to ${body}`, renewal ? 'Sep 4, 2023' : submitted],
          ['Approved, certificate issued', certificateData.issued],
          ...(renewal ? [['Surveillance audit passed', 'Sep 15, 2026']] : []),
          ...(['renew-check', 'renew-ready'].includes(stage) && certificateData.monitoring !== 'Valid'
            ? [[`Certificate expires ${certificateData.left}`, 'Nov 20, 2026']]
            : []),
          ...(stage === 'renew-review' ? [['Renewal submitted', 'Dec 4, 2026']] : []),
          ...(stage === 'renewed' ? [['Certificate renewed', 'Jan 8, 2027']] : [])
        ]
      : [
          changed,
          ...(['review'].includes(stage) ? [] : stage === 'withdrawn' ? [['Certification withdrawn', 'Dec 2, 2026']] : [['2 changes requested', 'Dec 12, 2026']]),
          ...(['resubmitted', 'decision'].includes(stage) || isCertified(material) ? [['Resubmitted with fixes', 'Dec 18, 2026']] : []),
          ...(stage === 'decision' ? [['Second review done', 'Jan 8, 2027']] : []),
          ...(isCertified(material) ? [['Approved, certificate issued', 'Jan 11, 2027']] : [])
        ]
  const side = [
    createCard({
      title: 'Certification details',
      content: lines([
        status,
        ['Case number', material.caseNumber, { copy: true }],
        ['Certification body', body],
        ['Standard', standardOf(material), { icon: 'book-open' }],
        ['Submitted', renewal ? 'Sep 4, 2023' : submitted],
        cycles,
        last
      ])
    }),
    createCard({
      title: 'History',
      content: createHistory({ items: events.map(([title, date], index) => ({ title, date, latest: index === events.length - 1 })) })
    })
  ]
  const empty = (title, description) => createCard({ content: createEmptyState({ title, description, wide: true }) })
  if (stage === 'review')
    return workspace(
      material,
      'certification',
      columns(empty('The review is in progress', `${body} is checking your files. Requested changes and the decision will show here.`), side)
    )
  if (stage === 'withdrawn')
    return workspace(
      material,
      'certification',
      columns(empty('Certification withdrawn', 'Submit the material again to start a new certification. Your files and results are still here.'), side)
    )
  if (!isCertified(material)) {
    const report = `Review-report_${material.caseNumber}.pdf`
    const label = h('p', 'pt-text pt-row pt-label ss-text-xs-semibold pt-tone-tertiary', {}, icon('chat-bubble-bottom-center-text'), 'Summary')
    return workspace(
      material,
      'certification',
      columns(
        createCard({
          title: 'Review report',
          content: [
            stack(
              1,
              label,
              paragraph(
                `${body} checked ${material.total} requirements. ${material.total - 2} are proven by the submitted files. Two need more evidence: the impact test covers only 8 mm samples, so the 16 mm flange is not tested, and drawing v4 has no designer signature. Fix only these two points, then resubmit within the second review cycle.`
              )
            ),
            createFileRow({
              name: report,
              meta: 'Reviewer report, Dec 12, 2026',
              badge: null,
              actions: [downloadAction('Download report', report)]
            })
          ]
        }),
        side
      )
    )
  }
  const warn = certificateData.monitoring !== 'Valid'
  const until = [toned(warn ? 'error' : 'success', certificateData.until)]
  if (certificateData.left) until.push(' ', toned('tertiary', `(${certificateData.left})`))
  const card = createCard({
    title: 'Certificate',
    content: stack(
      3,
      certificateFile(material),
      createFileRow({
        name: certificateData.letter,
        meta: `Decision letter, ${certificateData.letterDate}`,
        badge: null,
        actions: [downloadAction('Download decision letter', certificateData.letter)]
      }),
      infoGrid([
        ['Certificate number', certificateData.number],
        ['Issued', certificateData.issued],
        ['Valid until', h('span', '', {}, ...until)],
        ['Next audit', certificateData.audit]
      ])
    )
  })
  return workspace(
    material,
    'certification',
    columns(
      [
        certificateAlert(material),
        card,
        createCard({
          title: 'Monitoring',
          content: lines([
            ['Certificate validity', certificateData.monitoring],
            ['Standard version', material.standard === 'EN 10248-1' ? 'Under revision' : 'Current'],
            ['Evidence validity', 'All valid'],
            ['Surveillance audit', renewal ? 'Done, Sep 2026' : `Next: ${certificateData.audit}`]
          ])
        })
      ].filter(Boolean),
      side
    )
  )
}

const activityTab = (material) => {
  const table = dataTable({
    name: `activity-${material.id}`,
    title: 'Activity',
    searchLabel: 'Search actions or files',
    noun: 'events',
    perPage: 9,
    minWidth: 900,
    items: () => [...material.events.map((event) => ({ ...event, date: '2026-11-21', kind: 'Updates' })), ...activityOf(material)],
    search: ({ user, action, time }) => `${user} ${action} ${time}`,
    filters: [
      { key: 'person', label: 'Person', options: ['Emily Carter', 'SpecSure AI', 'Jake Miller', 'Rachel Moore', 'External lab'], value: ({ user }) => user },
      { key: 'action', label: 'Action', options: ['Uploads', 'AI analysis', 'Updates', 'Comments'], value: ({ kind }) => kind }
    ],
    date: { label: 'Date', value: ({ date }) => date },
    columns: [{ label: 'User', width: '260px' }, { label: 'Action' }, { label: 'Time', width: '210px' }],
    row: ({ user, action, time }) => ({
      cells: [{ type: 'user', text: user, avatar: { name: user, initials: user === 'SpecSure AI' ? 'AI' : undefined, src: user.startsWith(state.user.first) ? state.user.photo : '' } }, action, time]
    })
  })
  return workspace(material, 'activity', createCard({ content: table }))
}

const withMaterial = (render) => (params) => {
  const material = find(params.id)
  if (!material) return notFound()
  if (material.stage === 'draft') return go(`/materials/new/${material.draft.step}`)
  if (material.stage === 'analyzing') return analysis(material)
  if (material.stage === 'failed') return analysisFailed(material)
  return render(material, params)
}

route('/materials/:id', withMaterial(overview))
route('/materials/:id/analysis', withMaterial(overview))
route(
  '/materials/:id/requirements',
  withMaterial((material) => workspace(material, 'requirements', requirementsTab(material)))
)
route(
  '/materials/:id/requirements/:clause',
  withMaterial((material, { clause }) => workspace(material, 'requirements', requirementsTab(material, clause)))
)
route('/materials/:id/certification', withMaterial(certificationTab))
route('/materials/:id/activity', withMaterial(activityTab))

const sample = (id) => sampleMaterials().find((material) => material.id === id) ?? {}

const uploaded = (names) => Object.fromEntries(names.map(([key, name]) => [key, { name, status: 'uploaded' }]))

export const stageValues = (material) => {
  const base = { done: [], uploads: {}, note: undefined, analysis: undefined, renewal: undefined, archived: false, failedFile: undefined }
  const { code } = material
  const start = sample(material.id)
  const gaps = material.gaps.length ? material.gaps : (start.gaps ?? [])
  const names = [...new Set(gaps.map(({ upload }) => upload))]
  const after = { Drawing: `${code}_drawing_v4.dwg`, 'Test report': 'Impact-test-report_v2.pdf', 'Mill certificate': 'Mill-certificate_v2.pdf' }
  const first = { ...base, gaps, files: firstFiles(code) }
  const fixed = { ...base, files: fixedFiles(code), analyses: 2 }
  const issues = gaps.length && {
    'AI analysis in progress': { ...first, stage: 'analyzing', analysis: { step: 2, kind: 'first', running: false } },
    'AI analysis failed': { ...first, stage: 'failed' },
    'Issues found': { ...first, stage: 'issues', analyses: 1 },
    'Some issues marked as done': { ...first, stage: 'issues', done: gaps.slice(0, Math.ceil(gaps.length / 2)).map(({ clause }) => clause) },
    'Ready to analyze again': {
      ...first,
      stage: 'issues',
      done: gaps.map(({ clause }) => clause),
      uploads: uploaded(names.map((name) => [name, after[name] ?? `${name.replaceAll(' ', '-')}_v2.pdf`])),
      files: [...firstFiles(code), ...fixedFiles(code).slice(1)]
    }
  }
  return {
    ...(issues || {}),
    'All passed, ready to submit': { ...fixed, stage: 'passed' },
    'In review': { ...fixed, stage: 'review', cycle: 1 },
    'Changes requested': { ...fixed, stage: 'changes' },
    'Changes requested, fixed': {
      ...fixed,
      stage: 'changes',
      done: ['7.3', '8.2'],
      uploads: uploaded([
        ['Impact test report', 'Impact-test-report_v3.pdf'],
        ['Signed drawing', `${code}_drawing_v5_signed.pdf`]
      ])
    },
    'Resubmitted, second review': { ...fixed, stage: 'resubmitted', cycle: 2 },
    'Decision pending': { ...fixed, stage: 'decision', cycle: 2 },
    Certified: { ...fixed, stage: 'certified' },
    'Certified, renewal soon': { ...fixed, stage: 'soon' },
    'Certified, expiring': { ...fixed, stage: 'expiring' },
    'Certification withdrawn': { ...fixed, stage: 'withdrawn' },
    'Renewal, check files': { ...fixed, stage: 'renew-check' },
    'Renewal, ready to submit': { ...fixed, stage: 'renew-ready' },
    'Renewal in review': { ...fixed, stage: 'renew-review' },
    Renewed: { ...fixed, stage: 'renewed' }
  }
}

states('/materials/([^/]+)(?:/(?:analysis|requirements|certification|activity)(?:/[^/]+)?)?', ([, id]) => {
  const material = find(id)
  if (!material || material.stage === 'draft') return []
  const current = () => find(id) ?? {}
  return Object.entries(stageValues(material)).map(([label, values]) => ({
    label,
    active: () => {
      const { stage, done } = current()
      if (stage !== values.stage) return false
      if (label === 'Ready to analyze again' || label === 'Changes requested, fixed') return isReady(current())
      if (label === 'Some issues marked as done') return done.length > 0 && !isReady(current())
      if (label === 'Issues found' || label === 'Changes requested') return !done.length
      return true
    },
    apply: () => {
      if (state.account !== 'pro' && !['issues', 'analyzing', 'failed'].includes(values.stage)) update({ account: 'pro' })
      patch(id, values)
    }
  }))
})
