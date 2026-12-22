import { h } from '../../utils/dom.js'

export const avatarSizes = [28, 36, 40, 44, 48, 56, 64]

const initialsOf = (name) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export const createAvatar = ({ name = '', src, initials, size = 40 } = {}) => {
  if (src) return h('span', `ss-avatar ss-avatar--${size}`, {}, h('img', 'ss-avatar__image', { src, alt: name }))
  if (!name) return h('span', `ss-avatar ss-avatar--${size} ss-avatar--empty`, { role: 'img', 'aria-label': 'No person' })
  return h('span', `ss-avatar ss-avatar--${size}`, { role: 'img', 'aria-label': name }, initials ?? initialsOf(name))
}
