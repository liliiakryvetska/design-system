import { applyTheme, mountMenu, updateMenu } from './app/menu.js'
import { match, start } from './app/router.js'
import { state } from './app/store.js'
import { crashed, notFound } from './screens/system.js'
import './screens/auth.js'
import './screens/home.js'
import './screens/materials-list.js'
import './screens/new-material.js'
import './screens/material.js'
import './screens/submit.js'
import './screens/standards.js'
import './screens/notifications.js'
import './screens/settings.js'

const app = document.querySelector('#app')

const render = () => {
  const position = scrollY
  const found = match()
  const inApp = !/^#?\/?(sign|reset|onboarding)/.test(location.hash) && location.hash
  const draw = state.crashed && inApp ? crashed : (found?.render ?? notFound)
  app.replaceChildren(draw(found?.params ?? {}) ?? notFound())
  scrollTo(0, position)
  updateMenu()
}

applyTheme()
mountMenu()
start(render)
