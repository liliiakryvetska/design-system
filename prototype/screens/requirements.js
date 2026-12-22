import { createBadge } from '../../src/components/badge/badge.js'
import { createButton } from '../../src/components/button/button.js'
import { createCard } from '../../src/components/card/card.js'
import { createFileRow } from '../../src/components/file/file.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createRequirement } from '../../src/components/task/task.js'
import { attachTooltip } from '../../src/components/tooltip/tooltip.js'
import { h } from '../../src/utils/dom.js'
import { ask } from '../app/chat.js'
import { find, inReview, isDone, issuesOf, log, patch, uploadsOf } from '../app/materials.js'
import { go, path, refresh } from '../app/router.js'
import { columns } from '../app/shell.js'
import { state } from '../app/store.js'
import { confirm, drawer, row, stack, text, toast, toastWithUndo, uploadTimer, withMenu } from '../app/ui.js'
import { badge, tag } from '../data/badges.js'
import { changeDetails, defaultDetails, newFiles, requirementDetails, requirements } from '../data/materials.js'
import { randomFile } from '../data/pool.js'
import { showInFileDialog } from './dialogs.js'

const running = new Map()

const base = ({ id }) => `/materials/${id}/requirements`

const detailsOf = (material, issue) => {
  const known = material.stage === 'changes' ? changeDetails : material.code === 'WB-240' ? requirementDetails : {}
  return known[issue.clause] ?? defaultDetails(issue)
}

const setDone = (material, issue, done) => {
  patch(material.id, (item) => ({ done: done ? [...item.done, issue.clause] : item.done.filter((clause) => clause !== issue.clause) }))
  if (done) log(material.id, `Marked "${issue.clause} ${issue.name}" as done`)
  refresh()
  if (done)
    toastWithUndo(`${issue.clause} marked as done. Upload the file that proves it.`, () => {
      const current = find(material.id)
      if (current) setDone(current, issue, false)
    })
}

const panel = (title, ...content) => h('section', 'pt-panel', {}, text('sm-semibold', 'primary', title), ...content.filter(Boolean))

const openDetails = (material, issue) => {
  if (document.querySelector('dialog[open]')) return
  const details = detailsOf(material, issue)
  const done = isDone(material, issue)
  const facts = (items) => stack(3, ...items.map(([title, value, icon]) => createInfoLine({ title, value, icon: icon ?? null })))
  const dialog = drawer({
    title: `${issue.clause} ${issue.name}`,
    content: [
      panel(
        material.stage === 'changes' ? 'What the reviewer asks' : 'What AI found',
        row(2, createBadge({ ...badge(issue.reason), style: 'outlined' }), createBadge(tag(issue.file, 'document-text'))),
        text('sm-normal', 'primary', details.text),
        facts(details.facts)
      ),
      panel('What the standard asks', text('sm-normal', 'primary', details.asks), facts(details.askFacts)),
      panel('How to fix it', stack(3, ...details.fix.map((title, index) => createInfoLine({ title, icon: index ? 'document-text' : 'beaker' }))))
    ],
    left: [
      {
        label: done ? 'Mark as not done' : 'Mark as done',
        leftIcon: done ? 'arrow-uturn-left' : 'check',
        importance: done ? 'outlined' : 'filled',
        onclick: (button, node) => {
          node.close()
          setDone(find(material.id), issue, !done)
        }
      }
    ],
    right: [{ label: 'Close', importance: 'outlined' }]
  })
  dialog.addEventListener('close', () => path().startsWith(`${base(material)}/`) && go(base(material)))
}

const card = (material, issue) => {
  const done = isDone(material, issue)
  return createRequirement({
    clause: issue.clause,
    name: issue.name,
    state: done ? 'done' : 'not-passed',
    badges: [{ ...badge(issue.reason), style: 'outlined' }, tag(issue.file, 'document-text')],
    onShowInFile: !done && issue.show && (() => showInFileDialog(issue, detailsOf(material, issue))),
    onAskAi:
      !done &&
      (() =>
        ask(`Why is ${issue.clause} ${issue.name} ${issue.reason === 'Conflict' ? 'a conflict' : 'not passed'}?`, { label: `${issue.clause} ${issue.name}`, icon: 'clipboard-document-list' })),
    onOpen: () => go(`${base(material)}/${issue.clause}`),
    onToggle: (value) => setDone(material, issue, value)
  })
}

const passedList = (material, clauses, open) => {
  const list = requirements(material.total).filter(({ clause }) => !clauses.includes(clause))
  const key = `passed-${material.id}-${material.stage}`
  let expanded = state.view[key] ?? open
  const box = stack(3)
  const toggle = h('div', 'pt-row')
  const draw = () => {
    toggle.replaceChildren(
      createButton({
        label: `Passed (${list.length})`,
        rightIcon: expanded ? 'chevron-up' : 'chevron-down',
        type: 'gray',
        importance: 'text',
        size: 'sm',
        onclick: () => {
          expanded = !expanded
          state.view[key] = expanded
          draw()
        }
      })
    )
    toggle.firstChild.setAttribute('aria-expanded', String(expanded))
    box.hidden = !expanded
    box.replaceChildren(
      ...(expanded
        ? list.map(({ clause, name, file }) =>
            createRequirement({ clause, name, state: 'passed', badges: [{ ...badge('Passed'), style: 'outlined' }, tag(file, 'document-text')] })
          )
        : [])
    )
  }
  draw()
  return [toggle, box]
}

const fileFor = (material, name) => {
  const file = newFiles[name]
  if (!file) return randomFile(material.files.map((item) => item.name))
  return { name: file.prefix ? `${material.code}_${file.name}` : file.name, meta: file.meta }
}

const upload = (material, name) => {
  const { id } = material
  const file = fileFor(material, name)
  const set = (values) => patch(id, (item) => ({ uploads: { ...item.uploads, [name]: { ...file, ...item.uploads[name], ...values } } }))
  const show = () => path().startsWith(base(material)) && !document.querySelector('dialog[open]') && refresh()
  set({ status: 'uploading', progress: 8 })
  refresh()
  running.set(
    `${id}-${name}`,
    uploadTimer(
      (progress) => {
        set({ progress })
        show()
      },
      () => {
        set({ status: 'uploaded' })
        patch(id, (item) => ({ files: [...item.files.filter((other) => other.name !== file.name), file] }))
        log(id, `Uploaded ${file.name}`)
        show()
      }
    )
  )
}

const removeUpload = (material, name) => {
  const saved = material.uploads[name]
  confirm({
    title: `Delete ${saved.name}?`,
    description: 'Requirements linked to this file go back to No evidence.',
    destructive: true,
    confirmLabel: 'Delete',
    onConfirm: () => {
      const before = find(material.id)
      const linked = issuesOf(before).filter(({ upload }) => upload === name)
      const key = before.stage === 'changes' ? 'changes' : 'gaps'
      const uploads = { ...before.uploads }
      delete uploads[name]
      patch(material.id, {
        uploads,
        files: before.files.filter((file) => file.name !== saved.name),
        done: before.done.filter((clause) => !linked.some((issue) => issue.clause === clause)),
        [key]: before[key].map((issue) => (issue.upload === name ? { ...issue, reason: 'No evidence', show: false } : issue))
      })
      refresh()
      toastWithUndo('File deleted', () => {
        patch(material.id, { uploads: before.uploads, files: before.files, done: before.done, [key]: before[key] })
        refresh()
      })
    }
  })
}

const uploadRow = (material, name) => {
  const linked = issuesOf(material).filter((issue) => issue.upload === name)
  const open = linked.filter((issue) => !isDone(material, issue))
  const current = material.uploads[name]
  const meta = `For ${linked.map(({ clause, short }) => `${clause} ${short}`).join(', ')}`
  if (current?.status === 'uploading')
    return createFileRow({
      name,
      meta: current.name,
      status: 'uploading',
      progress: current.progress,
      onCancel: () => {
        running.get(`${material.id}-${name}`)?.()
        patch(material.id, (item) => {
          const uploads = { ...item.uploads }
          delete uploads[name]
          return { uploads }
        })
        refresh()
      }
    })
  if (current)
    return createFileRow({
      name,
      meta,
      status: 'uploaded',
      badge: badge('Uploaded'),
      actions: [{ icon: 'trash', label: `Delete ${current.name}`, onclick: () => removeUpload(material, name) }]
    })
  const node = createFileRow({
    name,
    meta,
    badge: null,
    button: { label: 'Upload', leftIcon: 'arrow-up-tray', disabled: open.length > 0, onclick: () => upload(material, name) }
  })
  if (open.length) {
    const button = node.querySelector('.ss-button')
    const mark = document.createComment('')
    button.replaceWith(mark)
    mark.replaceWith(
      attachTooltip(button, { text: `First mark as done: ${open.map(({ clause, short }) => `${clause} ${short}`).join(', ')}`, placement: 'top', align: 'end' })
    )
  }
  return node
}

const deleteFile = (material, file) =>
  confirm({
    title: `Delete ${file.name}?`,
    description: 'Requirements linked to this file go back to No evidence.',
    destructive: true,
    confirmLabel: 'Delete',
    onConfirm: () => {
      const { files } = find(material.id)
      patch(material.id, { files: files.filter(({ name }) => name !== file.name) })
      refresh()
      toastWithUndo('File deleted', () => {
        patch(material.id, { files })
        refresh()
      })
    }
  })

const replaceFile = (material, file) => {
  const wanted = file.meta.startsWith('Drawing') ? 'Drawings' : file.meta.startsWith('Mill') ? 'Mill certificate' : file.meta.startsWith('Test') ? 'Test report' : undefined
  const next = randomFile(
    material.files.map(({ name }) => name),
    wanted
  )
  const show = (values) => {
    patch(material.id, ({ files }) => ({ files: files.map((item) => (item.name === file.name || item.name === next.name ? { name: next.name, meta: next.meta, ...values } : item)) }))
    if (path().startsWith(base(material)) && !document.querySelector('dialog[open]')) refresh()
  }
  show({ progress: 8 })
  uploadTimer(
    (progress) => show({ progress }),
    () => {
      show({})
      log(material.id, `Replaced ${file.name} with ${next.name}`)
      toast('File replaced', { description: `${next.name} is in the files now.` })
    }
  )
}

const fileRow = (material, locked) => (file) => {
  if (file.progress) return createFileRow({ name: file.name, meta: file.meta, status: 'uploading', progress: file.progress })
  return withMenu(createFileRow({ name: file.name, meta: file.meta, badge: null, onMenu: () => {} }), [
    !locked && { label: 'Replace file', icon: 'arrow-up-tray', onSelect: () => replaceFile(material, file) },
    { label: 'Download', icon: 'arrow-down-tray', onSelect: () => toast(`${file.name} downloaded`) },
    !locked && { label: 'Delete file', icon: 'trash', onSelect: () => deleteFile(material, file) }
  ])
}

export const requirementsTab = (material, clause) => {
  const { stage } = material
  const changes = stage === 'changes'
  const active = ['issues', 'changes'].includes(stage)
  const issues = active ? issuesOf(material) : []
  const sorted = [...issues.filter((issue) => !isDone(material, issue)), ...issues.filter((issue) => isDone(material, issue))]
  const selected = clause && issues.find((issue) => issue.clause === clause)
  if (selected) setTimeout(() => openDetails(material, selected))
  const cards = sorted.map((issue) => card(material, issue))
  const main = changes
    ? [
        createCard({ title: `Requested changes (${issues.length})`, content: stack(3, ...cards) }),
        createCard({ title: 'Requirements', content: stack(3, ...passedList(material, [], false)) })
      ]
    : createCard({
        title: 'Requirements',
        content: stack(
          3,
          active && text('sm-semibold', 'secondary', `Not passed (${issues.length})`),
          ...cards,
          ...passedList(
            material,
            issues.map((issue) => issue.clause),
            !active
          )
        )
      })
  const side = [
    active &&
      createCard({
        title: 'Upload files',
        description: 'Mark the requirements as done, then upload the file that proves them.',
        content: stack(3, ...uploadsOf(material).map((name) => uploadRow(material, name)))
      }),
    createCard({
      title: `Files (${material.files.length})`,
      content: stack(3, ...material.files.map(fileRow(material, inReview(material))))
    })
  ].filter(Boolean)
  return columns(main, side, 380)
}
