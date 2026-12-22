import { createChoice } from '../../utils/choice.js'
import { h } from '../../utils/dom.js'

export const createCheckboxInput = ({ checked = false, minus = false, disabled = false, error = false, ...attributes } = {}) => {
  const input = h('input', 'ss-checkbox', { type: 'checkbox', disabled, 'aria-invalid': error ? 'true' : undefined, ...attributes })
  input.checked = checked && !minus
  input.indeterminate = minus
  return input
}

export const createCheckbox = ({ label, help, badge, ...options } = {}) =>
  createChoice(createCheckboxInput(options), { label, help, badge })
