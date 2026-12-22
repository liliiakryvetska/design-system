import { h } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { createIconButton } from '../icon-button/icon-button.js'

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const day = (date, shift = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift)
const same = (a, b) => Boolean(a && b) && day(a).getTime() === day(b).getTime()
const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })

export const dayStates = ['today', 'selected', 'range-start', 'in-range', 'range-end', 'outside', 'disabled']

export const createDay = ({ text = '15', states = [], disabled = false, ...attributes } = {}) =>
  h('button', ['ss-day', ...states.map((state) => `ss-day--${state}`)].join(' '), { type: 'button', disabled, ...attributes }, text)

export const createWeekday = (text = 'Mo') => h('span', 'ss-date-picker__weekday', {}, text)

export const createDatePickerHeader = ({ month = 'November', year = 2026, onPrevious, onNext } = {}) =>
  h(
    'div',
    'ss-date-picker__header',
    {},
    createIconButton({ icon: 'chevron-left', label: 'Previous month', type: 'gray', importance: 'text', size: 'sm', onclick: onPrevious }),
    h('div', 'ss-date-picker__label', { 'aria-live': 'polite' }, h('span', '', {}, month), h('span', '', {}, String(year))),
    createIconButton({ icon: 'chevron-right', label: 'Next month', type: 'gray', importance: 'text', size: 'sm', onclick: onNext })
  )

export const createDatePicker = ({
  range = false,
  value,
  start,
  end,
  today = new Date(),
  month = value ?? start ?? today,
  isDisabled = () => false,
  quickDates = false,
  onChange
} = {}) => {
  const state = { month: new Date(month.getFullYear(), month.getMonth(), 1), value, start, end, focus: day(value ?? start ?? month) }
  const root = h('div', 'ss-date-picker', { role: 'group', 'aria-label': range ? 'Choose dates' : 'Choose a date' })

  const statesOf = (date) => {
    const list = []
    if (date.getMonth() !== state.month.getMonth()) list.push('outside')
    if (same(date, today)) list.push('today')
    if (same(date, state.value) || (same(date, state.start) && (!state.end || same(state.start, state.end)))) list.push('selected')
    else if (same(date, state.start)) list.push('range-start')
    else if (same(date, state.end)) list.push('range-end')
    else if (state.start && state.end && date > day(state.start) && date < day(state.end)) list.push('in-range')
    return list
  }

  const select = (date) => {
    if (range) {
      if (!state.start || state.end || date < day(state.start)) Object.assign(state, { start: date, end: undefined })
      else state.end = date
    } else state.value = date
    show(date, true)
    onChange?.(range ? { start: state.start, end: state.end } : state.value)
  }

  const selectRange = (from, to) => {
    Object.assign(state, { start: from, end: to })
    show(to)
    onChange?.({ start: from, end: to })
  }

  const show = (date, focus = false) => {
    state.focus = date
    state.month = new Date(date.getFullYear(), date.getMonth(), 1)
    render()
    if (focus) root.querySelector('.ss-day[tabindex="0"]')?.focus()
  }

  const shiftMonth = (shift, focus = false) => {
    const last = new Date(state.month.getFullYear(), state.month.getMonth() + shift + 1, 0).getDate()
    show(new Date(state.month.getFullYear(), state.month.getMonth() + shift, Math.min(state.focus.getDate(), last)), focus)
  }

  const createCell = (date) => {
    const states = statesOf(date)
    const chosen = states.some((name) => ['selected', 'range-start', 'in-range', 'range-end'].includes(name))
    const cell = createDay({
      text: String(date.getDate()),
      states,
      disabled: isDisabled(date),
      tabindex: same(date, state.focus) ? 0 : -1,
      'aria-label': fullDate.format(date),
      'aria-pressed': String(chosen),
      'aria-current': same(date, today) ? 'date' : undefined
    })
    cell.addEventListener('click', () => select(date))
    cell.addEventListener('keydown', (event) => {
      const shift = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
      if (shift) {
        event.preventDefault()
        let next = day(date, shift)
        for (let tries = 0; isDisabled(next) && tries < 60; tries++) next = day(next, shift)
        if (!isDisabled(next)) show(next, true)
      } else if (event.key === 'PageUp' || event.key === 'PageDown') {
        event.preventDefault()
        shiftMonth(event.key === 'PageUp' ? -1 : 1, true)
      }
    })
    return cell
  }

  const render = () => {
    const first = day(state.month, -((state.month.getDay() + 6) % 7))
    const held = document.activeElement?.closest?.('.ss-date-picker') === root ? document.activeElement.getAttribute('aria-label') : null
    root.replaceChildren(
      createDatePickerHeader({
        month: months[state.month.getMonth()],
        year: state.month.getFullYear(),
        onPrevious: () => shiftMonth(-1),
        onNext: () => shiftMonth(1)
      }),
      h('div', 'ss-date-picker__week', { 'aria-hidden': 'true' }, ...weekdays.map(createWeekday)),
      h(
        'div',
        'ss-date-picker__days',
        {},
        ...Array.from({ length: 6 }, (_, week) =>
          h('div', 'ss-date-picker__week', {}, ...weekdays.map((_, index) => createCell(day(first, week * 7 + index))))
        )
      )
    )
    if (quickDates) {
      const shortcuts = range ? { Today: 0, 'Last 7 days': -6, 'Last 30 days': -29 } : { Today: 0, Tomorrow: 1, 'Next week': 7 }
      root.append(
        h(
          'div',
          'ss-date-picker__quick',
          {},
          ...Object.entries(shortcuts).map(([label, shift]) => {
            const button = createButton({ label, importance: 'outlined', size: 'xs' })
            button.addEventListener('click', () => (range ? selectRange(day(today, shift), day(today)) : select(day(today, shift))))
            return button
          })
        )
      )
    }
    if (held?.endsWith('month')) root.querySelector(`[aria-label="${held}"]`)?.focus()
  }

  render()
  return root
}
