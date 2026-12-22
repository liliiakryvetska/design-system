import { standards } from '../data/materials.js'
import { go, path, refresh } from './router.js'
import { state, update } from './store.js'
import { cancelButton, confirm, modal, toast, toastWithUndo } from './ui.js'

export const find = (id) => state.materials.find((material) => material.id === id)

export const patch = (id, changes) =>
  update({
    materials: state.materials.map((material) =>
      material.id === id ? { ...material, ...(typeof changes === 'function' ? changes(material) : changes) } : material
    )
  })

export const log = (id, action, user = `${state.user.first} ${state.user.last}`) =>
  patch(id, ({ events }) => ({ events: [{ user, action, time: 'Nov 21, 2026, 11:05 AM' }, ...events] }))

export const analysesLeft = () => (state.account === 'pro' ? state.usage.total - state.usage.used + state.usage.extra : state.account === 'new' ? 1 : 0)
export const standardOf = (material) => standards[material.standard]?.full ?? material.standard

export const issuesOf = (material) => (material.stage === 'changes' ? material.changes : material.gaps)
export const isDone = (material, { clause }) => material.done.includes(clause)
export const uploadsOf = (material) => [...new Set(issuesOf(material).map(({ upload }) => upload))]
export const isReady = (material) =>
  issuesOf(material).length > 0 &&
  issuesOf(material).every((issue) => isDone(material, issue)) &&
  uploadsOf(material).every((name) => material.uploads[name]?.status === 'uploaded')

export const inReview = ({ stage }) => ['review', 'resubmitted', 'decision', 'renew-review'].includes(stage)
export const isCertified = ({ stage }) => ['certified', 'soon', 'expiring', 'renewed', 'renew-check', 'renew-ready', 'renew-review'].includes(stage)
export const isRenewal = ({ stage }) => stage.startsWith('renew')

export const statusOf = (material) => {
  const { stage } = material
  if (stage === 'draft') return 'Draft'
  if (stage === 'analyzing') return 'Analyzing…'
  if (stage === 'issues') return isReady(material) ? 'In progress' : (material.status ?? 'Needs attention')
  if (stage === 'passed') return 'Ready to submit'
  if (stage === 'withdrawn') return 'In progress'
  if (inReview(material)) return 'In certification'
  if (['failed', 'changes', 'expiring', 'renew-check', 'renew-ready'].includes(stage)) return 'Needs attention'
  return 'Certified'
}

export const groupOf = (material) => {
  const status = statusOf(material)
  return ['Draft', 'Analyzing…'].includes(status) ? 'In progress' : status
}

export const noteOf = (material) => {
  const { stage, total, gaps } = material
  if (material.note) return material.note
  if (stage === 'draft') return `Saved on step ${material.draft.step === 'files' ? 3 : 2} of 3`
  if (stage === 'analyzing') return `${material.analysis?.step ?? 0} of ${material.files.length} files checked`
  if (stage === 'failed') return "One file can't be read"
  if (stage === 'issues' && isReady(material)) return 'Ready to analyze again'
  if (stage === 'issues' && material.status) return `${total - gaps.length} of ${total} requirements passed`
  if (stage === 'issues') return `${gaps.length} requirements not passed`
  if (stage === 'passed') return `All ${total} requirements passed`
  if (stage === 'withdrawn') return 'Certification withdrawn'
  if (stage === 'changes') return 'Requested changes'
  if (stage === 'review') return 'In review, cycle 1 of 2'
  if (stage === 'resubmitted') return 'In review, cycle 2 of 2'
  if (stage === 'decision') return 'Decision pending'
  if (stage === 'renew-review') return 'Renewal in review'
  return `Valid until ${certificateOf(material).until}`
}

export const certificateOf = (material) => {
  const base = {
    number: material.certificate,
    letter: `${material.caseNumber}_decision-letter.pdf`,
    letterDate: material.issued ?? 'Jan 11, 2027',
    issued: material.issued ?? 'Jan 11, 2027',
    until: material.validUntil ?? 'Jan 11, 2030',
    left: material.validUntil ? undefined : 'in 3 years',
    monitoring: 'Valid',
    audit: material.validUntil ? 'Oct 2027' : 'Jan 2028'
  }
  if (material.stage === 'soon') return { ...base, until: 'Jun 11, 2027', left: 'in 5 months' }
  if (material.stage === 'expiring') return { ...base, until: 'Feb 11, 2027', left: 'in 20 days', monitoring: 'Expires in 20 days' }
  if (material.stage === 'renewed')
    return { ...base, number: 'CB-2026-1302', letterDate: 'Jan 8, 2027', issued: 'Jan 8, 2027', until: 'Dec 20, 2029', left: 'in 3 years', audit: 'Dec 2027' }
  if (isRenewal(material) && material.renewal) return { ...base, ...material.renewal }
  if (isRenewal(material))
    return {
      ...base,
      letterDate: 'Dec 20, 2023',
      issued: 'Dec 20, 2023',
      until: 'Dec 20, 2026',
      left: 'in 30 days',
      monitoring: 'Expires in 30 days',
      audit: 'None before expiry'
    }
  return base
}

export const targetOf = (material) => (material.stage === 'draft' ? `/materials/new/${material.draft.step}` : `/materials/${material.id}`)

export const openMaterial = (material) => {
  if (material.stage === 'draft') update({ draft: { ...material.draft, id: material.id } })
  go(targetOf(material))
}

export const upgradeOrCreate = () => {
  if (state.account === 'trial') return freeLimit()
  update({ draft: null })
  go('/materials/new/details')
}

export const freeLimit = () => {
  import('../screens/dialogs.js').then(({ freeLimitDialog }) => freeLimitDialog())
}

export const startRenewal = (material) => {
  const { until, left, monitoring } = certificateOf(material)
  patch(material.id, { stage: 'renew-check', renewal: { until, left, monitoring }, note: undefined })
  go(`/materials/${material.id}`)
  refresh()
}

const spend = () => {
  if (state.account !== 'pro') return
  const { used, total, extra } = state.usage
  update({ usage: used < total ? { ...state.usage, used: used + 1 } : { ...state.usage, extra: extra - 1 } })
}

export const noAnalyses = () =>
  modal({
    title: "You're out of AI analyses",
    description: `You've used all ${state.usage.total} analyses this month. New ones arrive on Dec 1. Buy a credit pack to analyze now.`,
    right: [
      cancelButton('Not now'),
      {
        label: 'Buy credit pack',
        leftIcon: 'shopping-cart',
        onclick: (button, dialog) => {
          dialog.close()
          go('/settings/plan/credits')
        }
      }
    ]
  })

export const startAnalysis = (id, kind) => {
  spend()
  patch(id, { stage: 'analyzing', note: undefined, updated: 'Just now', analysis: { step: 0, kind, running: true } })
  log(id, 'Started the AI analysis')
  runAnalysis(id)
  go(`/materials/${id}/analysis`)
}

export const finishAnalysis = (id) => {
  const material = find(id)
  const { kind } = material.analysis
  const next = {
    first: { stage: 'issues', analyses: 1 },
    again: { stage: 'passed', analyses: material.analyses + 1 },
    renewal: { stage: 'renew-ready' }
  }[kind]
  patch(id, { ...next, analysis: undefined })
  log(
    id,
    kind === 'first' ? `Linked ${material.total - material.gaps.length} requirements to evidence` : `Checked ${material.total} requirements`,
    'SpecSure AI'
  )
  if (state.account === 'new') update({ account: 'trial' })
  if (path().startsWith(`/materials/${id}`)) return go(`/materials/${id}`)
  toast('AI analysis finished', { description: material.name, action: 'Open', onAction: () => go(`/materials/${id}`) })
  refresh()
}

const running = new Map()

export const runAnalysis = (id) => {
  if (running.has(id)) return
  const tick = () => {
    const material = find(id)
    if (material?.stage !== 'analyzing' || !material.analysis?.running) return running.delete(id)
    const step = material.analysis.step + 1
    if (step >= material.files.length) {
      running.delete(id)
      return finishAnalysis(id)
    }
    patch(id, { analysis: { ...material.analysis, step } })
    if (path().startsWith(`/materials/${id}`)) refresh()
    running.set(id, setTimeout(tick, 2600))
  }
  running.set(id, setTimeout(tick, 2600))
}

export const analyzeAgain = (material) => {
  if (analysesLeft() < 1) return state.account === 'pro' ? noAnalyses() : freeLimit()
  const renewal = isRenewal(material)
  const count = uploadsOf(material).length
  confirm({
    title: 'Analyze again?',
    description: `This uses 1 of your ${analysesLeft()} AI analyses left this month. ${
      renewal ? `AI checks that all ${material.total} requirements are still supported.` : `AI checks the ${count} new ${count === 1 ? 'file' : 'files'} and the requirements you marked as done.`
    }`,
    confirmLabel: 'Analyze again',
    onConfirm: () => startAnalysis(material.id, renewal ? 'renewal' : 'again')
  })
}

export const resubmit = (material) =>
  confirm({
    title: `Resubmit to ${material.body}?`,
    description: "This is review cycle 2 of 2 included in the price. Files can't be changed until the reviewer answers.",
    confirmLabel: 'Resubmit',
    onConfirm: () => {
      patch(material.id, { stage: 'resubmitted', cycle: 2, updated: 'Just now', done: [], uploads: {}, note: undefined })
      log(material.id, 'Resubmitted the material with fixes')
      go(`/materials/${material.id}`)
      refresh()
      toast(`Resubmitted. ${material.body} usually replies within 2 weeks.`)
    }
  })

export const submitAnyway = (material) => {
  const open = material.gaps.length
  confirm({
    title: `Submit with ${open} open issues?`,
    description: 'The certification body will likely ask for changes, and each extra review cycle costs €600.',
    confirmLabel: 'Submit anyway',
    onConfirm: () => {
      update({ submit: null })
      go(`/materials/${material.id}/submit`)
    }
  })
}

const question = ({ title, text, label, icon, destructive, onConfirm }) =>
  modal({
    title,
    description: undefined,
    content: [Object.assign(document.createElement('p'), { className: 'pt-text ss-text-sm-normal pt-tone-secondary', textContent: text })],
    right: [
      cancelButton(),
      {
        label,
        leftIcon: icon,
        type: destructive ? 'destructive' : 'primary',
        onclick: (button, dialog) => {
          dialog.close()
          onConfirm()
        }
      }
    ]
  })

export const archive = (material) =>
  question({
    title: `Archive ${material.name}?`,
    text: 'The material moves to the archive. Your team can still open it, but nobody can upload files or run an analysis. You can restore it any time.',
    label: 'Archive material',
    icon: 'archive-box',
    onConfirm: () => {
      patch(material.id, { archived: true })
      go('/materials')
      toastWithUndo(
        'Material archived',
        () => {
          patch(material.id, { archived: false })
          refresh()
        },
        { description: `${material.name} is in the archive now.` }
      )
    }
  })

export const removeMaterial = (material) =>
  question({
    title: `Delete ${material.name}?`,
    text: `This deletes the material, its ${material.files.length} files, analysis results and activity. Your team loses access too. You can't undo this.`,
    label: 'Delete material',
    icon: 'trash',
    destructive: true,
    onConfirm: () => {
      update({ materials: state.materials.filter(({ id }) => id !== material.id) })
      go('/materials')
      toast('Material deleted', { description: `${material.name} and its files are deleted.` })
    }
  })

export const withdraw = (material) =>
  question({
    title: `Withdraw ${material.code} from certification?`,
    text: 'We ask the certification body to stop the review. Your files and results stay here, and you can submit the material again later.',
    label: 'Withdraw certification',
    icon: 'archive-box',
    destructive: true,
    onConfirm: () => {
      patch(material.id, { stage: 'withdrawn', updated: 'Just now', note: undefined })
      log(material.id, 'Withdrew the certification')
      go(`/materials/${material.id}`)
      refresh()
      toast('Certification withdrawn', { description: 'The certification body stops the review.' })
    }
  })
