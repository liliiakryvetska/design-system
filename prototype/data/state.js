import { materials } from './materials.js'
import { notifications } from './notifications.js'
import { chats } from './chat.js'
import { team } from './team.js'

export const initialState = () => ({
  theme: 'light',
  account: 'pro',
  role: 'Org Admin',
  user: {
    first: 'Emily',
    last: 'Carter',
    email: 'emily.carter@northbeam-steel.com',
    title: 'Head of Quality',
    job: 'Quality & certification manager',
    photo: ''
  },
  billing: {
    company: 'Northbeam Steel sp. z o.o.',
    vat: 'PL5213456789',
    address: '1200 Liberty Ave, Pittsburgh, PA 15222, United States',
    email: 'finance@northbeam-steel.com'
  },
  company: {
    name: 'Northbeam Steel Inc.',
    country: 'United States',
    tax: 'US 84-2719306',
    address: '1200 Liberty Ave, Pittsburgh, PA 15222',
    products: ['Structural steel', 'Steel sheet piling', 'Fasteners']
  },
  usage: { used: 12, total: 20, extra: 0 },
  materials: materials(),
  notifications: notifications(),
  team: team(),
  homeClear: false,
  draft: null,
  submit: null,
  payment: { card: 'Visa ending in 4417', expires: '08/28', failed: false, failNext: false },
  chat: { open: false, id: null, title: 'New chat', messages: [], context: null, generating: false },
  chats: chats(),
  upload: {},
  view: {},
  offline: false,
  expired: false,
  loading: false,
  crashed: false,
  returnTo: '/home'
})
