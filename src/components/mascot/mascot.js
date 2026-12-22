import { h } from '../../utils/dom.js'
import base from './images/default.png'
import empty from './images/empty.png'
import error from './images/error.png'
import good from './images/good.png'
import hint from './images/hint.png'
import reading from './images/reading.png'
import success from './images/success.png'

const images = { default: base, hint, empty, reading, success, good, error }
export const mascotTypes = Object.keys(images)

export const createMascot = ({ type = 'default', size = 240 } = {}) =>
  h('img', 'ss-mascot', { src: images[type], width: size, height: size, alt: '' })
