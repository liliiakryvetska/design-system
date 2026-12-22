import { createButton } from '../../src/components/button/button.js'
import { createCard } from '../../src/components/card/card.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { h } from '../../src/utils/dom.js'
import { stack, text } from '../app/ui.js'

export const fillCard = (...content) => {
  const node = createCard({ content })
  node.classList.add('pt-card--fill')
  return node
}

export const lines = (items) => stack(3, ...items.map(([title, value, options]) => createInfoLine({ title, value, icon: null, ...options })))

export const infoGrid = (items) =>
  h('div', 'pt-info-grid', {}, ...items.map(([title, value, options]) => createInfoLine({ title, value, icon: null, alignment: 'vertical', ...options })))

export const paragraph = (content) => text('sm-normal', 'secondary', content)

export const actions = (...buttons) => h('div', 'pt-row pt-gap-3 pt-row--end pt-row--wrap', {}, ...buttons.filter(Boolean))

export const formActions = (...buttons) => {
  const node = actions(...buttons)
  node.classList.add('pt-actions-row')
  return node
}

export const backButton = (label, onclick, options = {}) =>
  createButton({ label, type: 'gray', importance: 'outlined', size: 'sm', leftIcon: label === 'Back' ? 'arrow-left' : undefined, onclick, ...options })

export const emptyCard = (options) => createCard({ content: createEmptyState(options) })
