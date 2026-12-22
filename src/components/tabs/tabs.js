import { h } from '../../utils/dom.js'
import { arrowTarget, setRoving } from '../../utils/roving.js'
import { createBadge } from '../badge/badge.js'

const tabBadge = (badge, highlighted) => createBadge({ label: badge, number: true, theme: highlighted ? 'yellow' : 'gray' })

const updateTab = (tab, selected) => {
  tab.setAttribute('aria-selected', String(selected))
  const badge = tab.querySelector('.ss-badge')
  badge?.replaceWith(tabBadge(badge.textContent, selected && !tab.disabled))
}

export const createTab = ({ label = 'Tab', badge, selected = false, disabled = false, panel } = {}) => {
  const tab = h(
    'button',
    'ss-tab',
    { type: 'button', role: 'tab', disabled, 'aria-controls': panel },
    h('span', '', {}, label),
    badge !== undefined && tabBadge(badge, false)
  )
  updateTab(tab, selected)
  return tab
}

export const createTabs = ({ items = [], label = 'Sections', onChange } = {}) => {
  const tabs = items.map(createTab)
  const select = (tab) => {
    if (tab.getAttribute('aria-selected') === 'true') return
    tabs.forEach((item) => updateTab(item, item === tab))
    setRoving(tabs, tab)
    onChange?.(tabs.indexOf(tab))
  }
  const list = h('div', 'ss-tabs', { role: 'tablist', 'aria-label': label }, ...tabs)

  setRoving(tabs, tabs.find((tab) => tab.getAttribute('aria-selected') === 'true' && !tab.disabled) ?? tabs.find((tab) => !tab.disabled))
  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab)))
  list.addEventListener('keydown', (event) => {
    const target = arrowTarget(event, tabs)
    if (!target) return
    event.preventDefault()
    target.focus()
    select(target)
  })
  return list
}
