import { h, icon as svg } from '../../utils/dom.js'

export const stepStatuses = ['upcoming', 'current', 'completed']

export const createStepNumber = ({ number = 1, status = 'upcoming', onSelect, label } = {}) =>
  h(
    onSelect ? 'button' : 'span',
    `ss-step__number ss-step__number--${status}`,
    { type: onSelect ? 'button' : undefined, 'aria-label': onSelect ? `Go to step ${number}: ${label}` : undefined, onclick: onSelect },
    status === 'completed' ? svg('check') : String(number)
  )

export const createStep = ({
  number = 1,
  label = 'Step',
  status = 'upcoming',
  orientation = 'horizontal',
  before = true,
  after = true,
  onSelect
} = {}) =>
  h(
    'li',
    `ss-step ss-step--${orientation} ss-step--${status}`,
    { 'aria-current': status === 'current' ? 'step' : undefined },
    h(
      'div',
      'ss-step__indicator',
      {},
      h('span', `ss-step__line${before ? '' : ' ss-step__line--off'}`),
      createStepNumber({ number, status, label, onSelect }),
      h('span', `ss-step__line${after ? '' : ' ss-step__line--off'}`)
    ),
    h('span', 'ss-step__label', {}, label)
  )

export const createStepper = ({ steps = [], current = 0, orientation = 'horizontal', container = false, onSelect } = {}) =>
  h(
    'ol',
    `ss-stepper ss-stepper--${orientation}${container ? ' ss-stepper--container' : ''}`,
    { 'aria-label': 'Progress' },
    ...steps.map((label, index) =>
      createStep({
        label,
        orientation,
        number: index + 1,
        status: index < current ? 'completed' : index === current ? 'current' : 'upcoming',
        before: index > 0,
        after: index < steps.length - 1,
        onSelect: onSelect && index < current ? () => onSelect(index) : undefined
      })
    )
  )
