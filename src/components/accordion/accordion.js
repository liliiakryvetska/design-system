import { h, icon as svg, uniqueId } from '../../utils/dom.js'

export const createAccordionHeader = ({ title = 'Accordion title', button, expanded = false, controls, level = 3, onToggle } = {}) =>
  h(
    'div',
    'ss-accordion__header',
    {},
    h(
      `h${level}`,
      'ss-accordion__heading',
      {},
      h(
        'button',
        'ss-accordion__toggle',
        { type: 'button', 'aria-expanded': String(expanded), 'aria-controls': controls, onclick: onToggle },
        title
      )
    ),
    button,
    svg('chevron-down', 'ss-accordion__chevron')
  )

export const createAccordion = ({ title, button, expanded = false, content = [], level, onToggle } = {}) => {
  const id = uniqueId('ss-accordion')
  const panel = h('div', 'ss-accordion__content', { id, hidden: !expanded }, ...[content].flat())
  const header = createAccordionHeader({
    title,
    button,
    expanded,
    level,
    controls: id,
    onToggle: () => {
      panel.hidden = !panel.hidden
      header.querySelector('.ss-accordion__toggle').setAttribute('aria-expanded', String(!panel.hidden))
      onToggle?.(!panel.hidden)
    }
  })
  return h('section', 'ss-accordion', {}, header, panel)
}
