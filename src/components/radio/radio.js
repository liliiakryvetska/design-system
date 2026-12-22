import { createChoice } from '../../utils/choice.js'
import { h } from '../../utils/dom.js'

export const createRadioInput = ({ checked = false, disabled = false, error = false, ...attributes } = {}) => {
  const input = h('input', 'ss-radio', { type: 'radio', disabled, 'aria-invalid': error ? 'true' : undefined, ...attributes })
  input.checked = checked
  return input
}

export const createRadio = ({ label, help, badge, ...options } = {}) =>
  createChoice(createRadioInput(options), { label, help, badge, className: 'ss-choice--radio' })
