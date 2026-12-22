import { createChat } from '../../src/components/chat/chat.js'
import { createInput } from '../../src/components/input/input.js'
import { standards } from '../data/materials.js'
import { answerTo, suggestions } from '../data/chat.js'
import { path, refresh } from './router.js'
import { state, update } from './store.js'
import { cancelButton, confirm, modal, toast, valueOf } from './ui.js'

let timer
const groups = ['Today', 'Yesterday', 'Last 7 days']

const topic = () => {
  const current = path()
  if (current.startsWith('/materials/') && !current.startsWith('/materials/new')) {
    const material = state.materials.find(({ id }) => id === current.split('/')[2])
    return ['review', 'changes', 'resubmitted', 'decision', 'withdrawn'].includes(material?.stage) ? 'certification' : 'material'
  }
  return ['standards', 'notifications', 'settings'].find((name) => current.startsWith(`/${name}`)) ?? 'home'
}

export const pageSuggestions = () => suggestions[topic()]

const pageContext = () => {
  const [, section, id] = path().split('/')
  const material = section === 'materials' && state.materials.find((item) => item.id === id)
  if (material) return { label: material.name, icon: 'cube' }
  const standard = section === 'standards' && Object.keys(standards).find((name) => name.toLowerCase().replaceAll(' ', '-') === id)
  if (standard) return { label: standards[standard].full, icon: 'book-open' }
  return { notifications: { label: 'Notifications', icon: 'bell' }, settings: { label: 'Settings', icon: 'cog-6-tooth' } }[section] ?? null
}

const place = () => {
  const current = path()
  const material = state.materials.find(({ id }) => id === current.split('/')[2])
  if (material) return material.name
  return { '/home': 'Home', '/materials': 'Materials', '/standards': 'Standards', '/notifications': 'Notifications' }[current] ?? 'SpecSure'
}

const chat = (changes) => update({ chat: { ...state.chat, ...changes } })

const redraw = () => {
  const node = document.querySelector('.ss-page > .ss-chat')
  if (!node || !state.chat.open) return refresh()
  const next = buildChat()
  node.replaceWith(next)
  const messages = next.querySelector('.ss-chat__messages')
  if (messages) messages.scrollTop = messages.scrollHeight
}

const stop = () => {
  clearTimeout(timer)
  chat({ generating: false })
}

const remember = () => {
  const { id, title, messages } = state.chat
  const others = state.chats.filter((item) => item.id !== id)
  const saved = state.chats.find((item) => item.id === id)
  update({ chats: [{ id, title, messages, meta: saved?.meta ?? `${place()} · Just now`, group: 'Today' }, ...others] })
}

export const ask = (question, context) => {
  clearTimeout(timer)
  const fresh = !state.chat.open || !state.chat.messages.length
  const answer = answerTo(question)
  chat({
    open: true,
    id: fresh ? `chat-${Date.now()}` : state.chat.id,
    title: fresh ? answer.title : state.chat.title,
    messages: [...(fresh ? [] : state.chat.messages), { role: 'user', text: question }],
    context: context ?? (state.chat.open ? state.chat.context : pageContext()),
    generating: true
  })
  remember()
  redraw()
  timer = setTimeout(() => {
    chat({ generating: false, messages: [...state.chat.messages, { role: 'assistant', text: answer.text, sources: answer.sources }] })
    remember()
    redraw()
  }, 1800)
}

export const openChat = () => {
  stop()
  chat({ open: true, id: null, title: 'New chat', messages: [], context: pageContext() })
  refresh()
}

const rename = (item) => {
  const input = createInput({ size: 'middle', label: 'Chat name', value: item.title })
  modal({
    title: 'Rename chat',
    content: [input],
    right: [
      cancelButton(),
      {
        label: 'Save',
        onclick: (button, dialog) => {
          const title = valueOf(input) || item.title
          update({ chats: state.chats.map((other) => (other.id === item.id ? { ...other, title } : other)) })
          if (state.chat.id === item.id) chat({ title })
          dialog.close()
          redraw()
        }
      }
    ]
  })
}

const remove = (item) =>
  confirm({
    title: 'Delete this chat?',
    description: `“${item.title}” will be deleted from the chat history.`,
    destructive: true,
    confirmLabel: 'Delete',
    onConfirm: () => {
      update({ chats: state.chats.filter(({ id }) => id !== item.id) })
      if (state.chat.id === item.id) chat({ id: null, title: 'New chat', messages: [], context: pageContext() })
      redraw()
      toast('Chat deleted')
    }
  })

export const buildChat = () => {
  const { title, messages, context, generating, id } = state.chat
  return createChat({
    title,
    messages: messages.map((message) => ({
      ...message,
      sources: message.sources?.map((source) => ({ ...source, href: `#${path()}` })),
      onCopy: (text) => {
        navigator.clipboard?.writeText(text).catch(() => {})
        toast('Answer copied')
      },
      onRate: () => toast('Thanks for your feedback')
    })),
    generating,
    generatingText: context?.icon === 'cube' ? 'Checking requirements and uploaded files' : 'Checking the standard and your files',
    suggestions: pageSuggestions().slice(0, 3),
    context: context?.label,
    contextIcon: context?.icon,
    onContextRemove: () => chat({ context: null }),
    history: groups
      .map((label) => ({
        label,
        items: state.chats
          .filter(({ group }) => group === label)
          .map((item) => ({
            title: item.title,
            meta: item.meta,
            selected: item.id === id,
            onOpen: () => {
              stop()
              chat({ id: item.id, title: item.title, messages: item.messages, context: pageContext() })
              redraw()
            },
            onRename: () => rename(item),
            onDelete: () => remove(item)
          }))
      }))
      .filter(({ items }) => items.length),
    onSend: (question) => ask(question),
    onStop: () => {
      stop()
      redraw()
    },
    onNew: () => {
      stop()
      chat({ id: null, title: 'New chat', messages: [], context: pageContext() })
      redraw()
    },
    onClose: () => {
      stop()
      chat({ open: false })
      refresh()
    }
  })
}
