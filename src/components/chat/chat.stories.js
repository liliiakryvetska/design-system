import { h } from '../../utils/dom.js'
import { list, setState, width } from '../../../.storybook/catalog.js'
import { createAskAi, createChat, createChatItem, createComposer, createMessage, createSuggestion, createSuggestions } from './chat.js'

const question = 'Why did clause 7.3 fail for WB-240?'
const answer = {
  role: 'assistant',
  text: 'The mill certificate shows a yield strength of 335 MPa. EN 10025-2 asks for at least 355 MPa for S355JR at this thickness, so the check failed.\n\nAsk the supplier for a certificate from a batch that meets 355 MPa, or upload test results from an accredited lab.',
  sources: [{ label: 'EN 10025-2:2019, clause 7.3', icon: 'book-open' }, { label: 'Mill_certificate.pdf, page 2' }]
}
const suggestions = ['Which requirements are still open?', 'What do I need before I submit WB-240?', 'Explain clause 7.3 in simple words']
const context = 'WB-240 Welded steel beam'
const history = [
  {
    label: 'Today',
    items: [
      { title: 'Yield strength in WB-240', meta: `${context} · 10:42`, selected: true },
      { title: 'Missing items for WB-240', meta: `${context} · 09:15` }
    ]
  },
  { label: 'Yesterday', items: [{ title: 'Which certificates expire soon', meta: 'Home · 11:03' }] }
]
const typed = 'Why did clause 7.3 fail for WB-240 and what should I ask the supplier for'
const panel = (options) => {
  const node = createChat({ suggestions, context, history, ...options })
  node.style.height = '900px'
  return node
}
const chatItem = (options) => createChatItem({ title: 'Yield strength in WB-240', meta: `${context} · 10:42`, ...options })

const liveChat = () => {
  const box = h('div')
  let messages = []
  let timer
  const show = (generating = false) =>
    box.replaceChildren(
      panel({
        messages,
        generating,
        title: messages[0]?.text ?? 'New chat',
        onSend: (text) => {
          messages = [...messages, { text }]
          show(true)
          timer = setTimeout(() => {
            messages = [...messages, answer]
            show()
          }, 2000)
        },
        onStop: () => {
          clearTimeout(timer)
          show()
        },
        onNew: () => {
          clearTimeout(timer)
          messages = []
          show()
        }
      })
    )
  show()
  return box
}

export default { title: 'Components/Chat' }

export const Live = { render: liveChat }
export const Empty = { render: () => panel() }
export const Generating = { render: () => panel({ messages: [{ text: question }], generating: true }) }
export const Answer = { render: () => panel({ title: question, messages: [{ text: question }, answer] }) }
export const History = { render: () => panel({ view: 'history' }) }
export const HistoryEmpty = { render: () => panel({ view: 'history', history: [] }) }
export const Messages = {
  render: () =>
    list({
      user: width(352, createMessage({ text: question })),
      assistant: width(352, createMessage(answer)),
      generating: width(352, createMessage({ role: 'generating', text: 'Checking the standard and your files' }))
    })
}
export const Composer = {
  render: () =>
    list({
      empty: width(368, createComposer({ context })),
      typing: width(368, setState(createComposer({ context, value: typed }), 'typing')),
      generating: width(368, createComposer({ context, generating: true }))
    })
}
export const AskAi = {
  render: () =>
    list({
      field: width(360, createAskAi({ suggestions })),
      suggestions: width(360, createSuggestions({ items: suggestions })),
      'suggestion, hovered': width(340, setState(createSuggestion({ text: suggestions[0] }), 'hovered')),
      'suggestion, focused': width(340, setState(createSuggestion({ text: suggestions[0] }), 'focused'))
    })
}
export const HistoryItem = {
  render: () =>
    list({
      default: width(352, chatItem()),
      hovered: width(352, setState(chatItem(), 'hovered')),
      selected: width(352, chatItem({ selected: true })),
      'long text': width(260, chatItem({ title: 'What changed in the 2025 version of the welded steel standard', selected: true }))
    })
}
