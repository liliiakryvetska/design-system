import { createBadge } from '../../src/components/badge/badge.js'
import { createButton } from '../../src/components/button/button.js'
import { createCard, createCommunication } from '../../src/components/card/card.js'
import { createDropzone, createFileRow } from '../../src/components/file/file.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createInput } from '../../src/components/input/input.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createRadio } from '../../src/components/radio/radio.js'
import { createStepper } from '../../src/components/stepper/stepper.js'
import { h } from '../../src/utils/dom.js'
import { analysesLeft, find, freeLimit, noAnalyses, startAnalysis } from '../app/materials.js'
import { go, onLeave, path, refresh, route } from '../app/router.js'
import { columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { cancelButton, confirm, modal, selectInput, setError, stack, text, toast, valueOf, withMenu } from '../app/ui.js'
import { badge } from '../data/badges.js'
import { newMaterial } from '../data/materials.js'
import { randomFile } from '../data/pool.js'
import { backButton, formActions } from './parts.js'

const families = ['Structural steel beams', 'Structural components', 'Hollow sections', 'Steel sheet piles', 'Fasteners']
const descriptionText = 'Welded I-beam from S355J2 steel plates, 240 mm high, for load-bearing building frames.'
const unreadable = "Some values in this low-quality scan can't be read. Upload a sharper copy if you have one."

export const catalog = [
  ['EN 10025-2', 'EN 10025-2:2019', 'Hot rolled products of structural steels: non-alloy structural steels.', 22],
  ['EN 1090-1', 'EN 1090-1:2009+A1:2011', 'Execution of steel structures: conformity assessment of structural components.', 16],
  ['EN 10219-1', 'EN 10219-1:2006', 'Cold formed welded structural hollow sections of non-alloy steels.', 19],
  ['EN 14399-1', 'EN 14399-1:2015', 'High-strength structural bolting assemblies for preloading: general requirements.', 14],
  ['EN 10248-1', 'EN 10248-1:1995', 'Hot rolled sheet piling of non alloy steels: technical delivery conditions.', 15]
]

const startFiles = () => [
  { name: 'WB-240_technical-specification.pdf', meta: 'Technical specification, 12 pages, 2.4 MB', type: 'Technical specification', status: 'uploaded' },
  { name: 'WB-240_drawing_v3.dwg', meta: 'Drawing, 3 sheets, 8.1 MB', type: 'Drawings', status: 'uploaded' },
  { name: 'Lab_test-report_2026-10.pdf', kind: 'Test report', done: 'Test report, 9 pages, 8.4 MB', size: 8.4, type: 'Test report', status: 'uploading', progress: 74 },
  { name: 'Mill-certificate_scan.jpg', meta: unreadable, type: 'Mill certificate', status: 'error', issue: 'unreadable' }
]

const example = () => ({
  name: 'WB-240 Welded steel beam',
  code: 'WB-240',
  family: families[0],
  description: descriptionText,
  standard: 'EN 10025-2',
  files: startFiles(),
  step: 'details'
})
const blank = () => ({ name: '', code: '', family: '', description: '', standard: 'EN 10025-2', files: [], step: 'details' })

const draft = () => {
  if (!state.draft) state.draft = example()
  else if (state.draft.empty) state.draft = blank()
  return state.draft
}
const change = (values) => update({ draft: { ...draft(), ...values } })

const timers = new Map()
const stopTimers = () => {
  timers.forEach((timer) => clearInterval(timer))
  timers.clear()
}

const settle = (files) =>
  files.map((file) => (file.status === 'uploading' ? { ...file, status: 'uploaded', meta: file.done, progress: undefined } : file))

const saveDraft = () => {
  stopTimers()
  const current = state.draft
  if (path().startsWith('/materials/new') || !current || current.finished || current.step === 'details' || !current.name) return
  const values = { ...current, files: settle(current.files) }
  const id = current.id ?? `draft-${current.code.toLowerCase()}`
  const saved = {
    ...newMaterial({ code: current.code, name: current.name, standard: current.standard, stage: 'draft', family: current.family, files: values.files }),
    id,
    fresh: true,
    draft: { ...values, id }
  }
  update({ draft: null, materials: [saved, ...state.materials.filter((item) => item.id !== id)] })
  toast('Draft saved', { description: `${current.name} is in your materials. You can continue any time.` })
  refresh()
}

const steps = ['details', 'standard', 'files']

const screen = (step, content) => {
  onLeave(saveDraft)
  return page({
    breadcrumbs: [['Materials', '/materials'], ['New material']],
    askAi: 'Which standard fits a welded steel beam?',
    content: [
      createPageHeading({
        title: 'New material',
        description: 'Tell us what you make. AI uses it to suggest the standard and the files you will need.'
      }),
      createStepper({
        steps: ['Material details', 'Standard', 'Files'],
        current: steps.indexOf(step),
        container: true,
        onSelect: (index) => go(`/materials/new/${steps[index]}`)
      }),
      content
    ]
  })
}

const next = (onclick) => createButton({ label: 'Continue', rightIcon: 'arrow-right', size: 'sm', onclick })

const messages = {
  name: 'Enter a material name.',
  code: 'Enter a product code. It identifies the material in your submission.',
  family: 'Choose a product family.',
  description: 'Add a short description so AI can suggest the standard.'
}

const details = () => {
  const values = draft()
  const failed = state.view.wizardErrors
  const helper = (key, hint) => (failed && !values[key] ? { helper: messages[key], helperType: 'error' } : { helper: hint })
  const fields = {
    name: createInput({ label: 'Material name', size: 'middle', value: values.name, placeholder: 'e.g. WB-240 Welded steel beam', ...helper('name') }),
    code: createInput({ label: 'Product code', size: 'middle', value: values.code, placeholder: 'e.g. WB-240', ...helper('code', 'Your internal code or SKU.') }),
    family: selectInput({
      label: 'Product family',
      size: 'middle',
      value: values.family,
      placeholder: 'Choose a product family',
      options: families,
      ...helper('family'),
      onChange: () => keep()
    }),
    description: createInput({
      label: 'Short description',
      size: 'middle',
      type: 'textarea',
      value: values.description,
      placeholder: 'e.g. Welded steel beam, S355J2, for building frames',
      ...helper('description', 'AI reads this to suggest the standard. Mention the material grade and intended use.')
    })
  }
  const read = () => Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, valueOf(input)]))
  const keep = () => {
    change(read())
    if (state.view.wizardErrors) redrawErrors()
  }
  const redrawErrors = () => {
    if (Object.values(read()).every(Boolean)) update({ view: { ...state.view, wizardErrors: false } })
  }
  Object.values(fields).forEach((input) =>
    input.addEventListener('input', () => {
      keep()
      const bad = input.querySelector('.ss-helper--error')
      if (bad) {
        bad.remove()
        input.querySelector('input, textarea').removeAttribute('aria-invalid')
      }
    })
  )
  return screen(
    'details',
    columns(
      createCard({
        title: 'Material details',
        description: 'You can change these later in the material settings.',
        content: [
          ...Object.values(fields),
          formActions(
            backButton('Cancel', () => {
              update({ draft: null, view: { ...state.view, wizardErrors: false } })
              go('/materials')
            }),
            next(() => {
              const entered = read()
              const missing = Object.keys(entered).some((key) => !entered[key])
              change(entered)
              update({ view: { ...state.view, wizardErrors: missing } })
              if (missing) return refresh()
              change({ step: 'standard' })
              go('/materials/new/standard')
            })
          )
        ]
      }),
      []
    )
  )
}

const facts = {
  'EN 10025-2': ['Yield and tensile strength, impact energy, dimensions, weldability', 'Specification, drawings, test report, mill certificate'],
  'EN 1090-1': ['Load-bearing capacity, tolerances, weldability, durability', 'Specification, drawings, welding procedure, test report'],
  'EN 10219-1': ['Yield and tensile strength, elongation, dimensions, weldability', 'Specification, drawings, test report, mill certificate'],
  'EN 14399-1': ['Preload, tensile strength, hardness, dimensions', 'Specification, drawings, bolt test report'],
  'EN 10248-1': ['Yield and tensile strength, dimensions, tolerances', 'Specification, drawings, test report, mill certificate']
}

const browseStandards = (onSelect) => {
  let chosen = draft().standard
  const list = stack(4)
  const search = createInput({ label: '', placeholder: 'Search by code or name', leftIcon: 'magnifying-glass', size: 'middle' })
  const fill = () => {
    const query = valueOf(search).toLowerCase()
    const found = catalog.filter((item) => item.join(' ').toLowerCase().includes(query))
    list.replaceChildren(
      ...(found.length
        ? found.map(([id, label, help, total]) =>
            createRadio({
              label,
              help: `${help} ${total} requirements.`,
              name: 'browse-standard',
              checked: id === chosen,
              onchange: () => (chosen = id)
            })
          )
        : [text('sm-normal', 'secondary', 'No standards found.')])
    )
  }
  search.addEventListener('input', fill)
  fill()
  modal({
    title: 'Browse all standards',
    description: 'Pick the standard you want to certify this material for.',
    content: [search, list],
    right: [
      cancelButton(),
      {
        label: 'Use this standard',
        onclick: (button, dialog) => {
          dialog.close()
          onSelect(chosen)
        }
      }
    ]
  })
}

const standard = () => {
  const chosen = draft().standard
  const shown = catalog.slice(0, 3)
  if (!shown.some(([id]) => id === chosen)) shown.push(catalog.find(([id]) => id === chosen))
  const current = catalog.find(([id]) => id === chosen)
  const pick = (id) => {
    change({ standard: id })
    refresh()
  }
  const info = (icon, title, value) => createInfoLine({ title, value, icon, alignment: 'vertical' })
  return screen(
    'standard',
    columns(
      createCard({
        title: 'Confirm the standard',
        description: 'AI suggested a standard from your description. Check it or pick another one.',
        content: [
          stack(
            4,
            ...shown.map(([id, label, help, total]) =>
              createRadio({
                label,
                help: `${help} ${total} requirements.`,
                badge: id === 'EN 10025-2' ? createBadge(badge('Recommended')) : undefined,
                name: 'standard',
                checked: id === chosen,
                onchange: () => pick(id)
              })
            )
          ),
          h(
            'div',
            '',
            { style: 'display: flex' },
            createButton({ label: 'Browse all standards', leftIcon: 'magnifying-glass', type: 'gray', importance: 'text', size: 'sm', onclick: () => browseStandards(pick) })
          ),
          formActions(
            backButton('Back', () => go('/materials/new/details')),
            next(() => {
              change({ step: 'files' })
              go('/materials/new/files')
            })
          )
        ]
      }),
      createCard({
        title: `What loads with ${chosen}`,
        description: 'These become your checklist in the material workspace.',
        content: stack(
          3,
          info('list-bullet', 'Requirements', `${current[3]} to prove`),
          info('document-check', 'Key characteristics', facts[chosen][0]),
          info('document-text', 'Files AI expects', facts[chosen][1]),
          info('clock', 'Standard version', `${current[1].match(/:(\d{4})/)[1]}, current`)
        )
      })
    )
  )
}

const files = () => {
  const list = stack(3)
  const side = stack(3)
  const start = createButton({ label: 'Start AI analysis', leftIcon: 'play', size: 'sm' })

  const setFiles = (action) => {
    change({ files: action(draft().files) })
    draw()
  }
  const set = (name, values) => setFiles((items) => items.map((item) => (item.name === name ? { ...item, ...values } : item)))

  const run = (name) => {
    clearInterval(timers.get(name))
    timers.set(
      name,
      setInterval(() => {
        const file = draft().files.find((item) => item.name === name)
        if (!file || file.status !== 'uploading') return clearInterval(timers.get(name))
        if (file.progress + 13 < 100) return set(name, { progress: file.progress + 13 })
        clearInterval(timers.get(name))
        set(name, { status: 'uploaded', meta: file.done, progress: undefined })
      }, 400)
    )
  }

  const incoming = (file) => ({
    name: file.name,
    kind: file.meta.split(',')[0],
    done: `${file.meta}, ${file.size} MB`,
    size: file.size,
    type: file.type,
    status: 'uploading',
    progress: 8
  })

  const add = () => {
    const file = incoming(randomFile(draft().files.map(({ name }) => name)))
    setFiles((items) => [...items, file])
    run(file.name)
  }

  const replace = (old) => {
    const file = incoming(randomFile(draft().files.map(({ name }) => name), old.type))
    setFiles((items) => items.map((item) => (item.name === old.name ? file : item)))
    run(file.name)
  }

  const remove = ({ name }) =>
    confirm({
      title: `Delete ${name}?`,
      description: 'The file is removed from this material.',
      destructive: true,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setFiles((items) => items.filter((item) => item.name !== name))
        toast('File deleted')
      }
    })

  const fileRow = (file) => {
    if (file.status === 'uploading')
      return createFileRow({
        name: file.name,
        meta: `${file.kind}, uploading ${((file.size * file.progress) / 100).toFixed(1)} of ${file.size} MB`,
        status: 'uploading',
        progress: file.progress,
        onCancel: () => setFiles((items) => items.filter((item) => item.name !== file.name))
      })
    if (file.issue === 'failed')
      return createFileRow({
        name: file.name,
        meta: 'Upload failed. Check your connection and try again.',
        status: 'error',
        badge: badge('Failed', { icon: 'exclamation-triangle' }),
        button: {
          label: 'Try again',
          leftIcon: 'arrow-path',
          onclick: () => {
            set(file.name, { status: 'uploading', issue: undefined, progress: 5 })
            run(file.name)
          }
        },
        actions: [{ icon: 'trash', label: 'Delete file', onclick: () => remove(file) }]
      })
    return withMenu(
      createFileRow({ name: file.name, meta: file.meta, status: file.status === 'error' ? 'error' : 'uploaded', onMenu: () => {} }),
      [
        { label: 'Replace file', icon: 'arrow-up-tray', onSelect: () => replace(file) },
        { label: 'Download', icon: 'arrow-down-tray', onSelect: () => toast(`${file.name} downloaded`) },
        { label: 'Delete file', icon: 'trash', onSelect: () => remove(file) }
      ]
    )
  }

  const expected = ['Technical specification', 'Drawings', 'Test report', 'Mill certificate', 'Declaration of performance']
  const statusOf = (type) => {
    const matching = draft().files.filter((file) => file.type === type)
    if (matching.some(({ status }) => status === 'uploaded')) return 'Added'
    if (matching.some(({ status }) => status === 'uploading')) return 'Uploading'
    if (matching.some(({ issue }) => issue === 'unreadable')) return 'Needs a sharper copy'
    return 'Missing'
  }

  const draw = () => {
    const items = draft().files
    list.replaceChildren(...items.map(fileRow))
    list.hidden = !items.length
    side.replaceChildren(...expected.map((title) => createInfoLine({ title, value: statusOf(title), icon: 'document-text' })))
    start.disabled = state.offline || !items.some(({ status }) => status === 'uploaded')
  }

  const begin = () => {
    const values = draft()
    const id = values.code.toLowerCase()
    const existing = find(id)
    const good = settle(values.files).filter(({ status }) => status === 'uploaded')
    const wb = values.code === 'WB-240'
    const created = {
      ...newMaterial({
        code: values.code,
        name: values.name,
        standard: values.standard,
        family: values.family,
        familyNote: values.family.toLowerCase(),
        gaps: 4,
        files: wb ? undefined : good.map(({ name, meta }) => ({ name, meta: meta.replace(/, [\d.]+ MB$/, '') }))
      }),
      fresh: true
    }
    if (existing?.created && wb) created.created = 'Nov 20, 2026'
    update({
      draft: { ...values, finished: true },
      materials: [created, ...state.materials.filter((item) => item.id !== id && item.id !== values.id)]
    })
    startAnalysis(id, 'first')
    update({ draft: null })
    toast(`${created.name} created. AI analysis started.`)
  }

  start.addEventListener('click', () => {
    if (analysesLeft() < 1) return state.account === 'pro' ? noAnalyses() : freeLimit()
    const bad = draft().files.filter(({ status }) => status === 'error')
    const left = analysesLeft()
    confirm({
      title: 'Start AI analysis?',
      description: `This uses 1 of your ${left} AI ${left === 1 ? 'analysis' : 'analyses'} left${state.account === 'pro' ? ' this month' : ''}.${
        bad.length ? ` ${bad.map(({ name }) => name).join(', ')} can't be read and will be skipped.` : ''
      }`,
      confirmLabel: 'Start analysis',
      onConfirm: begin
    })
  })

  draw()
  if (!state.view.holdUploads) draft().files.filter(({ status }) => status === 'uploading').forEach(({ name }) => setTimeout(() => path() === '/materials/new/files' && run(name), 2500))

  const left = analysesLeft()
  return screen(
    'files',
    columns(
      createCard({
        title: 'Upload files',
        description: 'Add everything you have for this material. AI sorts files by type and links them to requirements.',
        content: [
          createDropzone({ helper: 'PDF, DWG, DXF, JPG or PNG, up to 200 MB per file', onBrowse: add, onFiles: add }),
          list,
          formActions(
            createButton({ label: 'Skip for now', type: 'gray', importance: 'text', size: 'sm', onclick: () => go('/materials') }),
            backButton('Back', () => go('/materials/new/standard')),
            start
          )
        ]
      }),
      [
        createCommunication({
          title: 'Your AI analyses',
          description:
            state.account === 'pro'
              ? `This analysis uses 1 of your ${left} remaining AI analyses this month.`
              : 'This analysis uses the 1 free AI analysis of your plan.'
        }),
        createCard({
          title: `What AI expects for ${draft().standard}`,
          description: 'Upload what you have. You can add the rest later.',
          content: side
        })
      ]
    )
  )
}

route('/materials/new/details', details)
route('/materials/new/standard', standard)
route('/materials/new/files', files)

const setDraft = (values, view = {}) => () => {
  stopTimers()
  update({ account: state.account === 'trial' ? 'pro' : state.account, draft: { ...example(), step: 'files', ...values }, view: { ...state.view, wizardErrors: false, holdUploads: false, ...view } })
}
states('/materials/new/details', () => [
  { label: 'Example filled in', active: () => !state.view.wizardErrors && Boolean(draft().name), apply: setDraft({ step: 'details' }) },
  { label: 'Empty form', active: () => !state.view.wizardErrors && !draft().name, apply: setDraft({ ...blank() }) },
  { label: 'Required fields missing', active: () => state.view.wizardErrors, apply: setDraft({ step: 'details', code: '', description: '' }, { wizardErrors: true }) }
])
const statuses = () => draft().files.map(({ status, issue }) => issue ?? status)
const usage = (used) => update({ usage: { ...state.usage, used } })
states('/materials/new/files', () => [
  { label: 'Uploading, one file unreadable', active: () => statuses().includes('uploading'), apply: () => (setDraft({}, { holdUploads: true })(), usage(12)) },
  {
    label: 'All files uploaded',
    active: () => statuses().length > 0 && statuses().every((status) => status === 'uploaded'),
    apply: () => {
      setDraft({
        files: settle(startFiles()).map((file) =>
          file.status === 'error' ? { name: 'Mill-certificate_v2.pdf', meta: 'Mill certificate, 2 pages, 0.9 MB', type: 'Mill certificate', status: 'uploaded' } : file
        )
      })()
      usage(12)
    }
  },
  { label: 'No files yet', active: () => !statuses().length, apply: setDraft({ files: [] }) },
  {
    label: 'Upload failed',
    active: () => statuses().includes('failed'),
    apply: setDraft({ files: settle(startFiles()).slice(0, 3).map((file, index) => (index === 2 ? { ...file, done: file.meta, status: 'error', issue: 'failed' } : file)) })
  },
  { label: 'No AI analyses left', active: () => analysesLeft() < 1, apply: () => (setDraft({ files: settle(startFiles()).slice(0, 3) })(), usage(state.usage.total)) }
])
