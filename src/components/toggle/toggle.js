import { createChoice } from '../../utils/choice.js'
import { h } from '../../utils/dom.js'

export const createToggleInput = ({ checked = false, disabled = false, ...attributes } = {}) => {
  const input = h('input', 'ss-toggle', { type: 'checkbox', role: 'switch', disabled, ...attributes })
  input.checked = checked
  return input
}

export const createToggle = ({ label, help, ...options } = {}) =>
  createChoice(createToggleInput(options), { label, help, className: 'ss-choice--toggle' })
