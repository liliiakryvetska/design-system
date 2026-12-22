import { createToggle } from '../../src/components/toggle/toggle.js'
import { createRadio } from '../../src/components/radio/radio.js'
import { createButton } from '../../src/components/button/button.js'
import { createIconButton } from '../../src/components/icon-button/icon-button.js'
import { createInput } from '../../src/components/input/input.js'
import { createNavItem } from '../../src/components/page/page.js'
import { createSectionTitle } from '../../src/components/modal/modal.js'
import { h } from '../../src/utils/dom.js'
import { pages } from '../data/pages.js'
import { go, refresh } from './router.js'
import { currentStates } from './states.js'
import { reset, state, update } from './store.js'
import { closeDialogs, stack, text, toast } from './ui.js'

let query = ''
let opened = false

export const applyTheme = () => {
  document.documentElement.dataset.theme = state.theme
}

const root = h('div', 'pt-menu')
const button = createIconButton({
  icon: 'cog-6-tooth',
  label: 'Prototype settings',
  type: 'gray',
  importance: 'outlined',
  size: 'xs',
  onclick: () => toggle(!opened)
})
const panel = h('div', 'pt-menu__panel ss-scroll', { role: 'dialog', 'aria-label': 'Prototype settings' })

const toggle = (value) => {
  opened = value
  panel.hidden = !opened
  button.setAttribute('aria-expanded', String(opened))
  if (opened) fill()
}

const change = (action) => {
  closeDialogs()
  action()
  refresh()
  fill()
}

const stateList = () => {
  const list = currentStates()
  if (!list.length) return [text('sm-normal', 'secondary', 'This page has one state.')]
  return list.map(({ label, active, apply }) =>
    createRadio({ label, name: 'prototype-state', checked: Boolean(active?.()), onchange: () => change(apply) })
  )
}

const pageLinks = () => {
  const wanted = query.trim().toLowerCase()
  const groups = pages
    .map(({ title, items }) => ({ title, items: items.filter(({ label }) => `${title} ${label}`.toLowerCase().includes(wanted)) }))
    .filter(({ items }) => items.length)
  if (!groups.length) return [text('sm-normal', 'secondary', 'No pages found.')]
  return groups.map(({ title, items }) =>
    h(
      'nav',
      'pt-menu__links',
      { 'aria-label': title },
      text('xs-semibold', 'tertiary', title),
      ...items.map(({ label, target, before }) => {
        const link = createNavItem({ label, href: `#${target}` })
        link.addEventListener('click', (event) => {
          event.preventDefault()
          closeDialogs()
          before?.()
          toggle(false)
          go(target)
        })
        return link
      })
    )
  )
}

const option = (label, name, extra) =>
  createToggle({
    label,
    checked: state[name],
    onchange: (event) => {
      const value = event.target.checked
      change(() => update({ [name]: value }))
      extra?.()
    }
  })

const fill = () => {
  const links = stack(3, ...pageLinks())
  const position = panel.scrollTop
  panel.replaceChildren(
    createSectionTitle({ title: 'States on this screen' }),
    ...stateList(),
    createSectionTitle({ title: 'Go to page' }),
    createInput({
      label: '',
      size: 'small',
      leftIcon: 'magnifying-glass',
      placeholder: 'Search pages',
      'aria-label': 'Search pages',
      value: query,
      oninput: (event) => {
        query = event.target.value
        links.replaceChildren(...pageLinks())
      }
    }),
    links,
    createSectionTitle({ title: 'For every page' }),
    createToggle({
      label: 'Dark theme',
      checked: state.theme === 'dark',
      onchange: (event) => {
        update({ theme: event.target.checked ? 'dark' : 'light' })
        applyTheme()
      }
    }),
    option('Offline', 'offline'),
    option('Loading', 'loading'),
    option('Something went wrong', 'crashed'),
    option('Session expired', 'expired'),
    createToggle({
      label: 'Technical Contributor role',
      checked: state.role !== 'Org Admin',
      onchange: (event) => {
        const role = event.target.checked ? 'Technical Contributor' : 'Org Admin'
        change(() => update({ role }))
      }
    }),
    createButton({
      label: 'Show error toast',
      type: 'gray',
      importance: 'outlined',
      size: 'sm',
      onclick: () =>
        toast("Couldn't save changes", { severity: 'error', description: 'Check your connection and try again.' })
    }),
    createButton({
      label: 'Reset the demo',
      type: 'gray',
      importance: 'outlined',
      size: 'sm',
      leftIcon: 'arrow-path',
      onclick: () =>
        change(() => {
          reset()
          go('/sign-in')
        })
    })
  )
  panel.scrollTop = position
}

export const updateMenu = () => opened && fill()

export const mountMenu = () => {
  panel.hidden = true
  root.append(panel, button)
  document.body.append(root)
  document.addEventListener('mousedown', (event) => {
    if (opened && !root.contains(event.target)) toggle(false)
  })
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && opened) {
      event.stopPropagation()
      toggle(false)
      button.focus()
    }
  })
}
