import { createButton } from '../../src/components/button/button.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { h } from '../../src/utils/dom.js'
import { go, refresh } from '../app/router.js'
import { page } from '../app/shell.js'
import { update } from '../app/store.js'

const home = (options) => createButton({ label: 'Go to Home', leftIcon: 'home', size: 'sm', onclick: () => go('/home'), ...options })
const screen = (options, breadcrumbs = [['Home']], askAi = 'Which certificates expire this year?') =>
  page({ breadcrumbs, askAi, content: h('div', 'pt-screen', {}, createEmptyState({ wide: true, ...options })) })

export const notFound = () =>
  screen({
    title: 'Page not found',
    description: "This page doesn't exist or was moved. Check the link, or go back to Home.",
    actions: [home()]
  })

export const crashed = () =>
  screen({
    title: 'Something went wrong',
    description: "We couldn't load this page. Try again in a minute. If it keeps happening, write to support@specsure.com.",
    mascot: 'error',
    actions: [
      createButton({
        label: 'Try again',
        leftIcon: 'arrow-path',
        size: 'sm',
        onclick: () => {
          update({ crashed: false })
          refresh()
        }
      }),
      home({
        leftIcon: undefined,
        importance: 'outlined',
        onclick: () => {
          update({ crashed: false })
          go('/home')
        }
      })
    ]
  })

export const noAccess = (section, reason) =>
  screen(
    { title: `You don't have access to ${section}`, description: reason, actions: [home()] },
    [['Settings', '/settings/profile'], [section]],
    'When is my next invoice?'
  )
