import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'
import { createSpinner } from '../spinner/spinner.js'
import { createProgress } from '../table/table.js'

export const fileStatuses = ['uploaded', 'uploading', 'error']
export const activityStatuses = ['done', 'running', 'warning']

export const createDropzone = ({
  title = 'Drop files here or browse',
  helper,
  icon = 'arrow-up-tray',
  button = 'Browse files',
  accept,
  multiple = true,
  onBrowse,
  onFiles
} = {}) => {
  const picker = h('input', '', { type: 'file', accept, multiple, hidden: true })
  const browse = button && createButton({ label: button, type: 'gray', importance: 'outlined', size: 'sm' })
  const zone = h(
    'div',
    'ss-dropzone',
    browse ? { 'data-clickable': Boolean(onBrowse) } : { role: 'button', tabindex: 0 },
    svg(icon, 'ss-dropzone__icon'),
    h('p', 'ss-dropzone__title', {}, title),
    helper && h('p', 'ss-dropzone__helper', {}, helper),
    browse,
    picker
  )
  const open = () => (onBrowse ? onBrowse() : picker.click())
  const send = (files) => files.length && onFiles?.([...files])

  if (browse) (onBrowse ? zone : browse).addEventListener('click', open)
  else {
    zone.addEventListener('click', (event) => event.target !== picker && open())
    zone.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      open()
    })
  }
  picker.addEventListener('change', () => {
    send(picker.files)
    picker.value = ''
  })
  zone.addEventListener('dragover', (event) => {
    event.preventDefault()
    zone.dataset.state = 'hovered'
  })
  zone.addEventListener('dragleave', (event) => {
    if (!zone.contains(event.relatedTarget)) delete zone.dataset.state
  })
  zone.addEventListener('drop', (event) => {
    event.preventDefault()
    delete zone.dataset.state
    send(event.dataTransfer.files)
  })
  return zone
}

const fileBadges = {
  uploaded: { label: 'Uploaded', theme: 'green' },
  uploading: { label: 'Uploading', icon: 'loading' },
  error: { label: "Can't read", theme: 'red', icon: 'exclamation-triangle' }
}

export const createFileRow = ({
  name,
  meta,
  icon = 'document-text',
  status = 'uploaded',
  badge = fileBadges[status],
  progress = 0,
  issues = [],
  expandable = issues.length > 0,
  expanded = false,
  button,
  onShare,
  onMenu,
  onCancel,
  actions = []
} = {}) => {
  const small = { type: 'gray', importance: 'text', size: 'xs' }
  const list = issues.length > 0 && h('div', 'ss-file__issues', {}, ...issues)
  const expand =
    expandable &&
    createIconButton({
      icon: 'chevron-down',
      label: 'Show issues',
      type: 'gray',
      importance: 'text',
      size: 'sm',
      onclick: () => toggle(expand.getAttribute('aria-expanded') !== 'true')
    })
  const toggle = (open) => {
    expand.setAttribute('aria-expanded', String(open))
    if (list) list.hidden = !open
  }
  if (expand) {
    expand.classList.add('ss-file__expand')
    toggle(expanded)
  }

  return h(
    'article',
    `ss-file ss-file--${status}`,
    {},
    h(
      'div',
      'ss-file__row',
      {},
      svg(icon, 'ss-file__icon'),
      h(
        'div',
        'ss-file__text',
        {},
        h('p', 'ss-file__name', { title: name }, name),
        meta && h('p', 'ss-file__meta', {}, meta),
        status === 'uploading' && createProgress({ value: progress, label: `Uploading ${name}` })
      ),
      badge && createBadge(badge),
      issues.length > 0 && createBadge({ label: `${issues.length} ${issues.length === 1 ? 'issue' : 'issues'}`, theme: 'red', style: 'outlined' }),
      button && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...button }),
      onShare && createIconButton({ ...small, icon: 'share', label: 'Share', onclick: onShare }),
      ...actions.map((action) => createIconButton({ ...small, ...action })),
      status === 'uploading'
        ? onCancel && createIconButton({ ...small, icon: 'x-mark', label: 'Cancel upload', onclick: onCancel })
        : onMenu && createIconButton({ ...small, icon: 'ellipsis-horizontal', label: 'More actions', onclick: onMenu }),
      expand
    ),
    list
  )
}

const line = (width) => h('span', 'ss-document__line', { style: `width: ${width}px` })

export const createDocumentPreview = ({ heading, highlight, note, page = 1, pages = 1 } = {}) =>
  h(
    'figure',
    'ss-document',
    {},
    h(
      'div',
      'ss-document__page',
      {},
      h('p', 'ss-document__heading', {}, heading),
      ...[380, 300, 340].map(line),
      highlight && h('div', 'ss-document__highlight', {}, h('span', '', {}, highlight), note && h('span', 'ss-document__note', {}, note)),
      ...[360, 280, 390, 240, 320].map(line)
    ),
    h('figcaption', 'ss-document__counter', {}, `Page ${page} of ${pages}`)
  )

export const createActivity = ({ status = 'done', action, file, time } = {}) =>
  h(
    'div',
    `ss-activity ss-activity--${status}`,
    {},
    h(
      'div',
      'ss-activity__content',
      {},
      status === 'running'
        ? createSpinner({ label: 'In progress' })
        : svg(status === 'done' ? 'check-circle' : 'exclamation-triangle', 'ss-activity__icon'),
      h('span', 'ss-activity__action', {}, action),
      file && createBadge({ label: file, style: 'outlined', icon: 'document-text' })
    ),
    time && h('span', 'ss-activity__time', {}, time)
  )
