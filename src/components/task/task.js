import { coverLink } from '../../utils/cover-link.js'
import { h, icon as svg } from '../../utils/dom.js'
import { createBadge } from '../badge/badge.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

export const requirementStates = ['not-passed', 'done', 'passed', 'locked']

const taskIcons = {
  blocking: 'exclamation-triangle',
  'missing-evidence': 'document-minus',
  'to-check': 'eye',
  'good-to-know': 'information-circle'
}
export const taskTypes = Object.keys(taskIcons)

export const createRequirement = ({ clause, name, state = 'not-passed', badges = [], onShowInFile, onAskAi, onToggle, onOpen } = {}) => {
  let current = state
  const clickable = state === 'not-passed' || state === 'done'
  const check = h(
    clickable ? 'button' : 'span',
    'ss-requirement__check',
    clickable
      ? { type: 'button', 'aria-pressed': String(state === 'done'), 'aria-label': `Mark ${clause} as done` }
      : { role: 'img', 'aria-label': 'Done, can’t be changed' },
    svg('check')
  )
  const showInFile =
    onShowInFile && state !== 'locked' && createButton({ label: 'Show in file', rightIcon: 'arrow-up-right', type: 'gray', importance: 'outlined', size: 'sm' })
  if (showInFile) showInFile.addEventListener('click', onShowInFile)
  const actions = [
    showInFile,
    onAskAi &&
      state !== 'locked' &&
      createIconButton({
        icon: 'solid/chat-bubble-left-right',
        label: 'Ask AI',
        type: 'gray',
        importance: 'outlined',
        size: 'sm',
        onclick: onAskAi
      })
  ].filter(Boolean)

  const card = h(
    'article',
    `ss-requirement ss-requirement--${state}${onOpen ? ' ss-requirement--clickable' : ''}`,
    {},
    state === 'passed' ? svg('solid/check-circle', 'ss-requirement__passed') : check,
    h(
      'div',
      'ss-requirement__text',
      {},
      h(
        'p',
        'ss-requirement__title',
        {},
        h('span', 'ss-requirement__clause', {}, clause),
        h('span', 'ss-requirement__name', {}, onOpen ? coverLink(name, { onOpen }) : name)
      ),
      badges.length > 0 && h('div', 'ss-requirement__meta', {}, ...badges.map((badge) => createBadge({ style: 'outlined', ...badge })))
    ),
    actions.length > 0 && h('div', 'ss-requirement__actions', {}, ...actions)
  )

  if (clickable) {
    check.addEventListener('click', () => {
      card.classList.remove(`ss-requirement--${current}`)
      current = current === 'done' ? 'not-passed' : 'done'
      card.classList.add(`ss-requirement--${current}`)
      check.setAttribute('aria-pressed', String(current === 'done'))
      onToggle?.(current === 'done')
    })
  }
  return card
}

export const createTaskGroup = ({ title, description } = {}) =>
  h(
    'div',
    'ss-task-group',
    {},
    h('h3', 'ss-task-group__title', {}, title),
    description && h('p', 'ss-task-group__description', {}, description)
  )

export const createTask = ({ type = 'blocking', card = false, title, description, source, sourceIcon, button, menu } = {}) =>
  h(
    'article',
    `ss-task${card ? ' ss-task--card' : ''}`,
    {},
    h('span', 'ss-task__frame', {}, svg(taskIcons[type], 'ss-task__icon')),
    h(
      'div',
      'ss-task__text',
      {},
      h('p', 'ss-task__title', {}, title),
      description && h('p', 'ss-task__description', {}, description),
      source && h('p', 'ss-task__source', {}, sourceIcon && svg(sourceIcon), h('span', '', {}, source))
    ),
    (button || menu) &&
      h(
        'div',
        'ss-task__actions',
        {},
        button && createButton({ type: 'gray', importance: 'outlined', size: 'sm', ...button }),
        menu &&
          createIconButton({ icon: 'ellipsis-horizontal', label: 'More actions', type: 'gray', importance: 'text', size: 'sm', ...menu })
      )
  )
