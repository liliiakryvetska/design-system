import { state, update } from '../app/store.js'
import { stageValues } from '../screens/material.js'

const as = (account, changes = {}) => () => update({ account, homeClear: false, ...changes })
const pro = () => state.account !== 'pro' && update({ account: 'pro' })
const stage = (id, name) => () => {
  pro()
  update({ materials: state.materials.map((item) => (item.id === id ? { ...item, ...stageValues(item)[name] } : item)) })
}

export const pages = [
  {
    title: 'Sign in and onboarding',
    items: [
      { label: 'Sign in', target: '/sign-in' },
      { label: 'Forgot password', target: '/reset' },
      { label: 'Set new password', target: '/reset/new' },
      { label: 'Sign up', target: '/sign-up' },
      { label: 'Verify email', target: '/sign-up/verify' },
      { label: 'Onboarding, about you', target: '/onboarding/about' },
      { label: 'Onboarding, company', target: '/onboarding/company' },
      { label: 'Onboarding, team', target: '/onboarding/team' }
    ]
  },
  {
    title: 'Home',
    items: [
      { label: 'Home, daily use', target: '/home', before: as('pro') },
      { label: 'Home, first visit', target: '/home', before: as('new') },
      { label: 'Home, first analysis ready', target: '/home', before: as('trial') },
      { label: 'Home, all clear', target: '/home', before: as('pro', { homeClear: true }) }
    ]
  },
  {
    title: 'Materials',
    items: [
      { label: 'Materials list', target: '/materials', before: pro },
      { label: 'New material, details', target: '/materials/new/details', before: pro },
      { label: 'New material, standard', target: '/materials/new/standard', before: pro },
      { label: 'New material, files', target: '/materials/new/files', before: pro },
      { label: 'WB-240 overview', target: '/materials/wb-240', before: pro },
      { label: 'WB-240 requirements & files', target: '/materials/wb-240/requirements', before: pro },
      { label: 'WB-240 certification', target: '/materials/wb-240/certification', before: pro },
      { label: 'WB-240 activity', target: '/materials/wb-240/activity', before: pro },
      { label: 'AI analysis in progress', target: '/materials/wb-240/analysis', before: stage('wb-240', 'AI analysis in progress') },
      { label: 'Submit material', target: '/materials/wb-240/submit', before: stage('wb-240', 'All passed, ready to submit') },
      { label: 'SP-08 renewal', target: '/materials/sp-08', before: pro },
      { label: 'AB-16 certified', target: '/materials/ab-16', before: pro }
    ]
  },
  {
    title: 'Standards',
    items: [
      { label: 'Standards list', target: '/standards', before: pro },
      { label: 'EN 10025-2 requirements', target: '/standards/en-10025-2', before: pro },
      { label: 'EN 10025-2 versions & changes', target: '/standards/en-10025-2/versions', before: pro },
      { label: 'EN 10025-2 your materials', target: '/standards/en-10025-2/materials', before: pro }
    ]
  },
  {
    title: 'Notifications',
    items: [
      { label: 'Notifications', target: '/notifications', before: pro },
      { label: 'EN 10025-2 update', target: '/notifications/en-10025-2', before: pro }
    ]
  },
  {
    title: 'Settings',
    items: [
      { label: 'My profile', target: '/settings/profile' },
      { label: 'Company', target: '/settings/company' },
      { label: 'Team & roles', target: '/settings/team' },
      { label: 'Plan & AI usage', target: '/settings/plan' },
      { label: 'Buy credit pack', target: '/settings/plan/credits', before: pro },
      { label: 'Billing', target: '/settings/billing', before: pro }
    ]
  },
  { title: 'System', items: [{ label: 'Page not found', target: '/missing-page' }] }
]
