import { coverLink } from '../../utils/cover-link.js'
import { h, icon as svg } from '../../utils/dom.js'
import { attachDropdown, createActionItem, createDropdown } from '../dropdown/dropdown.js'
import { createIconButton } from '../icon-button/icon-button.js'
import { createTextField } from '../input/input.js'
import { createMascot } from '../mascot/mascot.js'
import { createSpinner } from '../spinner/spinner.js'

const textButton = (options) => createIconButton({ type: 'gray', importance: 'text', size: 'sm', ...options })

export const createSuggestion = ({ text, onSelect } = {}) =>
  h('button', 'ss-suggestion', { type: 'button', onclick: () => onSelect?.(text) }, svg('chat-bubble-left'), h('span', '', {}, text))

export const createSuggestions = ({ title = 'Suggestions', items = [], onSelect } = {}) =>
  h(
    'div',
    'ss-suggestions',
    { role: 'group', 'aria-label': title },
    h('p', 'ss-chat-label', {}, title),
    ...items.map((text) => createSuggestion({ text, onSelect }))
  )

export const createAskAi = ({ placeholder = 'Ask anything about your materials', suggestions = [], onAsk, onOpen } = {}) => {
  const ask = (text) => {
    if (!text.trim()) return
    panel.hidden = true
    input.value = ''
    onAsk?.(text.trim())
  }
  const field = createTextField({
    size: 'middle',
    leftIcon: 'solid/chat-bubble-left-right',
    placeholder,
    'aria-label': placeholder,
    onkeydown: (event) => event.key === 'Enter' && ask(event.target.value)
  })
  const input = field.querySelector('input')
  if (onOpen) {
    const chatIcon = field.querySelector('.ss-field__icon')
    const button = h('button', 'ss-ask-ai__open', { type: 'button', 'aria-label': 'Open chat', onclick: () => onOpen() })
    chatIcon.replaceWith(button)
    button.append(chatIcon)
  }
  const panel = createSuggestions({ items: suggestions, onSelect: ask })
  panel.hidden = true
  const root = h('div', 'ss-ask-ai', {}, field, panel)
  const show = () => {
    panel.hidden = suggestions.length === 0
  }
  input.addEventListener('focus', show)
  input.addEventListener('click', show)
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) panel.hidden = true
  })
  panel.addEventListener('mousedown', (event) => event.preventDefault())
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      input.focus()
      panel.hidden = true
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    show()
    const stops = [input, ...panel.querySelectorAll('button')]
    const step = event.key === 'ArrowDown' ? 1 : -1
    stops[(stops.indexOf(document.activeElement) + step + stops.length) % stops.length].focus()
  })
  return root
}

export const createMessage = ({ role = 'user', text, sources = [], actions = true, onCopy, onRate } = {}) => {
  if (role === 'user') return h('div', 'ss-message ss-message--user', {}, h('p', 'ss-message__bubble', {}, text))
  if (role === 'generating')
    return h(
      'div',
      'ss-message ss-message--generating',
      { role: 'status' },
      h('span', 'ss-message__spinner', { 'aria-hidden': 'true' }, createSpinner()),
      h('span', '', {}, text)
    )
  return h(
    'div',
    'ss-message ss-message--assistant',
    {},
    createMascot({ size: 28 }),
    h(
      'div',
      'ss-message__body',
      {},
      h('p', 'ss-message__text', {}, text),
      sources.length > 0 &&
        h(
          'div',
          'ss-message__sources',
          {},
          h('p', 'ss-message__sources-title', {}, 'Sources'),
          ...sources.map(({ label, icon = 'document-text', href = '#' }) =>
            h('a', 'ss-message__source', { href }, svg(icon), h('span', '', {}, label))
          )
        ),
      actions &&
        h(
          'div',
          'ss-message__actions',
          {},
          textButton({ icon: 'document-duplicate', label: 'Copy', onclick: () => onCopy?.(text) }),
          textButton({ icon: 'hand-thumb-up', label: 'Helpful', onclick: () => onRate?.('up') }),
          textButton({ icon: 'hand-thumb-down', label: 'Not helpful', onclick: () => onRate?.('down') })
        )
    )
  )
}

export const createComposer = ({
  context,
  contextIcon = 'cube',
  value = '',
  generating = false,
  placeholder = generating ? 'Ask a follow-up question' : 'Ask about this page, your files or a standard',
  onSend,
  onStop,
  onContextRemove
} = {}) => {
  const input = h('textarea', 'ss-composer__input', { rows: 1, placeholder, 'aria-label': placeholder })
  input.value = value
  const chip =
    context &&
    h(
      'div',
      'ss-composer__context',
      {},
      svg(contextIcon),
      h('span', '', {}, context),
      h(
        'button',
        '',
        {
          type: 'button',
          'aria-label': `Remove ${context}`,
          onclick: () => {
            chip.remove()
            input.focus()
            onContextRemove?.()
          }
        },
        svg('x-mark')
      )
    )
  const send = () => {
    const text = input.value.trim()
    if (!text || generating) return
    input.value = ''
    update()
    onSend?.(text)
  }
  const button = generating
    ? createIconButton({ icon: 'solid/stop', label: 'Stop', type: 'gray', importance: 'outlined', size: 'sm', onclick: () => onStop?.() })
    : createIconButton({ icon: 'arrow-up', label: 'Send', size: 'sm', onclick: send })
  const update = () => {
    if (!generating) button.disabled = !input.value.trim()
    input.style.height = 'auto'
    if (input.value && input.isConnected) input.style.height = `${input.scrollHeight}px`
  }
  input.addEventListener('input', update)
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    send()
  })
  update()

  return h(
    'div',
    'ss-composer',
    {},
    chip,
    input,
    h(
      'div',
      'ss-composer__actions',
      {},
      h('span', 'ss-composer__hint', {}, generating ? 'Writing the answer' : 'Shift + Enter for a new line'),
      button
    )
  )
}

export const createChatItem = ({ title, meta, selected = false, onOpen = () => {}, onRename, onDelete } = {}) => {
  const more = attachDropdown(
    textButton({ icon: 'ellipsis-horizontal', label: `More actions for ${title}` }),
    createDropdown({
      label: title,
      items: [
        createActionItem({ label: 'Rename', icon: 'pencil', onSelect: () => onRename?.() }),
        createActionItem({ label: 'Delete', icon: 'trash', type: 'destructive', onSelect: () => onDelete?.() })
      ]
    })
  )
  return h(
    'div',
    'ss-chat-item',
    { 'aria-current': selected ? 'true' : undefined },
    h(
      'div',
      'ss-chat-item__text',
      {},
      h('p', 'ss-chat-item__title', {}, coverLink(title, { onOpen })),
      h('span', 'ss-chat-item__meta', {}, meta)
    ),
    h('div', 'ss-chat-item__more', {}, more)
  )
}

const createEmptyChat = ({ emptyTitle, emptyDescription, suggestions, onSend }) =>
  h(
    'div',
    'ss-chat__empty ss-scroll',
    {},
    createMascot({ size: 96 }),
    h(
      'div',
      'ss-chat__empty-text',
      {},
      h('p', 'ss-chat__empty-title', {}, emptyTitle),
      h('p', 'ss-chat__empty-description', {}, emptyDescription)
    ),
    suggestions.length > 0 &&
      h(
        'div',
        'ss-chat__group',
        {},
        h('p', 'ss-chat-label', {}, 'Suggestions'),
        ...suggestions.map((text) => createSuggestion({ text, onSelect: onSend }))
      )
  )

const createHistoryView = ({ history }) => {
  const list = h('div', '', { style: 'display: contents' })
  const show = (query) => {
    const groups = history
      .map(({ label, items }) => ({
        label,
        items: items.filter(({ title, meta }) => `${title} ${meta}`.toLowerCase().includes(query.trim().toLowerCase()))
      }))
      .filter(({ items }) => items.length > 0)
    list.replaceChildren(
      ...(groups.length
        ? groups.map(({ label, items }) =>
            h('div', 'ss-chat__group', {}, h('p', 'ss-chat-label', {}, label), ...items.map((item) => createChatItem(item)))
          )
        : [h('p', 'ss-chat__not-found', {}, query ? 'No chats found' : 'No chats yet')])
    )
  }
  show('')
  return h(
    'div',
    'ss-chat__history ss-scroll',
    {},
    createTextField({
      size: 'middle',
      leftIcon: 'magnifying-glass',
      placeholder: 'Search chats',
      'aria-label': 'Search chats',
      oninput: (event) => show(event.target.value)
    }),
    list
  )
}

export const createChat = ({
  title = 'New chat',
  view = 'chat',
  messages = [],
  generating = false,
  generatingText = 'Checking the standard and your files',
  history = [],
  suggestions = [],
  context,
  contextIcon,
  value,
  emptyTitle = 'Ask me about your materials',
  emptyDescription = 'I check your files against the standards and show where each answer comes from.',
  onContextRemove,
  onSend,
  onStop,
  onNew,
  onClose
} = {}) => {
  const root = h('aside', 'ss-chat', { 'aria-label': 'AI chat' })
  const action = (icon, label, onclick) => textButton({ icon, label, size: 'base', onclick })

  const show = (current) => {
    const isHistory = current === 'history'
    const isEmpty = messages.length === 0 && !generating
    const header = h(
      'header',
      'ss-chat__header',
      {},
      isHistory && action('arrow-left', 'Back to chat', () => show('chat')),
      h('h2', 'ss-chat__title', {}, isHistory ? 'Chat history' : title),
      h(
        'div',
        'ss-chat__actions',
        {},
        action('plus', 'New chat', () => onNew?.()),
        !isHistory && action('clock', 'Chat history', () => show('history')),
        action('x-mark', 'Close', () => onClose?.())
      )
    )
    if (isHistory) {
      root.replaceChildren(header, createHistoryView({ history }))
      return
    }
    root.replaceChildren(
      header,
      isEmpty
        ? createEmptyChat({ emptyTitle, emptyDescription, suggestions, onSend })
        : h(
            'div',
            'ss-chat__messages ss-scroll',
            { 'aria-live': 'polite' },
            ...messages.map((message) => createMessage(message)),
            generating && createMessage({ role: 'generating', text: generatingText })
          ),
      h(
        'div',
        'ss-chat__composer',
        {},
        createComposer({
          context,
          contextIcon,
          value,
          generating,
          placeholder: isEmpty ? undefined : 'Ask a follow-up question',
          onContextRemove,
          onSend,
          onStop
        })
      )
    )
  }
  show(view)
  return root
}
