import { h } from './dom.js'

export const coverLink = (text, { href, onOpen } = {}) => {
  if (href) return h('a', 'ss-cover-link', { href, onclick: onOpen }, text)
  if (onOpen) return h('button', 'ss-cover-link', { type: 'button', onclick: onOpen }, text)
  return text
}
