import { createAlert } from '../../src/components/alert/alert.js'
import { createConnectedAccount } from '../../src/components/auth/auth.js'
import { createAvatar } from '../../src/components/avatar/avatar.js'
import { createBadge } from '../../src/components/badge/badge.js'
import { createButton } from '../../src/components/button/button.js'
import { createCard, createCommunication } from '../../src/components/card/card.js'
import { createCheckbox } from '../../src/components/checkbox/checkbox.js'
import { createDropdown, createActionItem } from '../../src/components/dropdown/dropdown.js'
import { createEmptyState } from '../../src/components/empty-state/empty-state.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createInput, createLabel } from '../../src/components/input/input.js'
import samplePhoto from '../../src/components/mascot/images/good.png'
import { createPageHeading } from '../../src/components/page/page.js'
import { createRadio } from '../../src/components/radio/radio.js'
import { createProgress, createTable } from '../../src/components/table/table.js'
import { createTabs } from '../../src/components/tabs/tabs.js'
import { h, icon } from '../../src/utils/dom.js'
import { dataTable } from '../app/data-table.js'
import { go, path, refresh, route } from '../app/router.js'
import { activeMaterials, columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import {
  busy,
  cancelButton,
  confirm,
  isEmail,
  modal,
  passwordInput,
  selectInput,
  setError,
  stack,
  text,
  toast,
  toastWithUndo,
  valueOf
} from '../app/ui.js'
import { badge } from '../data/badges.js'
import { initialState } from '../data/state.js'
import { copy, inviteDialog, materialPicker, uploadLinkDialog } from './dialogs.js'
import { rowMenu } from './materials-list.js'
import { actions, backButton, lines, paragraph } from './parts.js'
import { cardForm, wallets } from './payment.js'
import { noAccess } from './system.js'

const admin = (section, reason, render) => () => (state.role === 'Org Admin' ? render() : noAccess(section, reason))
const pair = (...inputs) => h('div', 'pt-row pt-gap-3 pt-row--top pt-fill', {}, ...inputs)

const saveButton = (heading) => {
  const button = heading.querySelector('.ss-page-heading__actions .ss-button')
  button.disabled = true
  return button
}

const talkToSales = () => {
  const message = createInput({ size: 'middle', label: 'What do you need?', type: 'textarea', value: '', placeholder: 'e.g. Two plants, single sign-on and 100 AI analyses per month' })
  modal({
    title: 'Talk to sales',
    description: `We reply to ${state.user.email} within one business day.`,
    content: [message],
    right: [
      cancelButton(),
      {
        label: 'Send message',
        leftIcon: 'envelope',
        onclick: (button, dialog) => {
          if (!valueOf(message)) return setError(message, 'Tell us in a few words what you need.')
          busy(button, () => {
            dialog.close()
            toast('Message sent', { description: 'Our team will write to you within one business day.' })
          })
        }
      }
    ]
  })
}

const adjustPhoto = (onSave) => {
  const size = 240
  const image = h('img', 'pt-crop__photo', { src: samplePhoto, alt: '', draggable: false })
  const area = h('div', 'pt-crop', {}, image, h('div', 'pt-crop__circle'))
  const slider = h('input', 'pt-slider', { type: 'range', min: 100, max: 250, value: 150, 'aria-label': 'Zoom' })
  const position = { x: 0, y: 0 }
  const limit = (value) => {
    const free = (size * slider.value) / 100 / 2 - size / 2
    return Math.max(-free, Math.min(free, value))
  }
  const draw = () => {
    position.x = limit(position.x)
    position.y = limit(position.y)
    const width = (size * slider.value) / 100
    image.style.width = `${width}px`
    image.style.transform = `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`
    slider.style.setProperty('--value', `${((slider.value - 100) / 150) * 100}%`)
  }
  let from
  area.addEventListener('pointerdown', (event) => {
    from = { x: event.clientX - position.x, y: event.clientY - position.y }
    area.setPointerCapture(event.pointerId)
  })
  area.addEventListener('pointermove', (event) => {
    if (!from) return
    position.x = event.clientX - from.x
    position.y = event.clientY - from.y
    draw()
  })
  const release = () => (from = null)
  area.addEventListener('pointerup', release)
  area.addEventListener('pointercancel', release)
  slider.addEventListener('input', draw)
  draw()
  modal({
    title: 'Adjust photo',
    content: [
      area,
      h('div', 'pt-row pt-gap-3 pt-zoom', {}, icon('magnifying-glass-minus'), slider, icon('magnifying-glass-plus')),
      text('sm-normal', 'tertiary', 'Drag the photo to move it. Use the slider to zoom.')
    ],
    right: [
      cancelButton(),
      {
        label: 'Save photo',
        onclick: (button, dialog) => {
          const canvas = document.createElement('canvas')
          canvas.width = canvas.height = 128
          const width = (128 * slider.value) / 100
          const ratio = 128 / size
          const context = canvas.getContext('2d')
          context.fillStyle = getComputedStyle(area).getPropertyValue('--ss-surface-brand-muted')
          context.fillRect(0, 0, 128, 128)
          context.drawImage(image, 64 - width / 2 + position.x * ratio, 64 - width / 2 + position.y * ratio, width, width)
          onSave(canvas.toDataURL('image/png'))
          dialog.close()
        }
      }
    ]
  })
}

const changePassword = () => {
  const current = passwordInput({ size: 'middle', label: 'Current password', value: 'demo-password' })
  const next = passwordInput({ size: 'middle', label: 'New password', helper: 'At least 10 characters, with a number or a symbol.' })
  const again = passwordInput({ size: 'middle', label: 'Repeat new password' })
  modal({
    title: 'Change password',
    content: [current, next, again],
    right: [
      cancelButton(),
      {
        label: 'Change password',
        onclick: (button, dialog) => {
          const value = valueOf(next)
          if (!valueOf(current)) return setError(current, 'Enter your current password.')
          if (value.length < 10 || !/[^a-z]/i.test(value)) return setError(next, 'Use at least 10 characters, with a number or a symbol.')
          if (value !== valueOf(again)) return setError(again, "The passwords don't match.")
          busy(button, () => {
            dialog.close()
            toast('Password changed', { description: 'Use the new password the next time you sign in.' })
          })
        }
      }
    ]
  })
}

const accounts = () => (state.view.appleConnected ? ['google', 'apple'] : ['google'])

const profile = () => {
  const { user } = state
  const draft = { ...user, ...state.view.profileDraft }
  const reminders = { ...defaults(), ...state.view.reminders }
  const heading = createPageHeading({ title: 'My profile', primary: { label: 'Save changes', onclick: () => save() } })
  const button = saveButton(heading)
  const fields = {
    first: createInput({ label: 'First name', value: draft.first }),
    last: createInput({ label: 'Last name', value: draft.last }),
    title: createInput({ label: 'Job title', value: draft.title }),
    job: selectInput({
      label: 'Your role',
      value: draft.job,
      options: ['Quality & certification manager', 'Product manager', 'Engineer', 'Lab specialist', 'Company owner'],
      onChange: () => check()
    }),
    email: createInput({ label: 'Work email', value: draft.email })
  }
  const boxes = Object.entries(reminders).map(([label, checked]) => createCheckbox({ label, checked, onchange: () => check() }))
  const read = () => Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, valueOf(input)]))
  const chosen = () => Object.fromEntries(Object.keys(reminders).map((label, index) => [label, boxes[index].querySelector('input').checked]))
  const check = () => {
    const values = read()
    const changed = Object.keys(values).some((key) => values[key] !== user[key]) || Object.entries(chosen()).some(([label, value]) => value !== reminders[label])
    state.view.profileDraft = values
    button.disabled = !changed && !state.view.photoChanged
  }
  Object.values(fields).forEach((input) => input.addEventListener('input', check))
  const save = () => {
    const values = read()
    if (!values.first) return setError(fields.first, 'Enter your first name.')
    if (!values.last) return setError(fields.last, 'Enter your last name.')
    if (!isEmail(values.email)) return setError(fields.email, 'Enter a valid work email.')
    busy(button, () => {
      update({
        user: { ...state.user, ...values },
        team: { ...state.team, members: state.team.members.map((item) => (item.you ? { ...item, name: `${values.first} ${values.last}` } : item)) },
        view: { ...state.view, reminders: chosen(), profileDraft: undefined, photoChanged: false }
      })
      refresh()
      toast('Changes saved')
    })
  }
  const setPhoto = (photo, title, description) => {
    update({ user: { ...state.user, photo }, view: { ...state.view, photoChanged: true } })
    refresh()
    toast(title, { description })
  }
  const choose = () => adjustPhoto((photo) => setPhoto(photo, 'Photo updated', 'Your new photo shows across SpecSure.'))
  const gray = { type: 'gray', importance: 'outlined' }
  const photo = h(
    'div',
    'pt-stack pt-gap-2',
    {},
    createLabel({ text: 'Photo' }),
    h(
      'div',
      'pt-row pt-gap-4',
      {},
      createAvatar({ name: `${user.first} ${user.last}`, src: user.photo, size: 64 }),
      stack(
        2,
        h(
          'div',
          'pt-row pt-gap-2',
          {},
          createButton({ label: user.photo ? 'Change photo' : 'Upload photo', leftIcon: 'arrow-up-tray', size: 'sm', ...gray, onclick: choose }),
          user.photo &&
            createButton({
              label: 'Remove',
              leftIcon: 'trash',
              type: 'destructive',
              importance: 'text',
              size: 'sm',
              onclick: () => setPhoto('', 'Photo removed', 'Your initials show instead.')
            })
        ),
        text('xs-normal', 'tertiary', 'JPG or PNG, up to 5 MB. Your team sees it next to your name.')
      )
    )
  )
  const connected = accounts()
  const node = page({
    breadcrumbs: [['Settings'], ['My profile']],
    askAi: 'How do I change my email?',
    content: [
      heading,
      columns(
        [
          createCard({
            title: 'Personal details',
            description: 'Shown to your team and in the activity history.',
            content: [photo, pair(fields.first, fields.last), fields.title, fields.job]
          }),
          createCard({
            title: 'Sign-in and security',
            content: [
              fields.email,
              stack(
                3,
                createConnectedAccount({ title: 'Google account', meta: `Connected as ${user.email}`, connected: true }),
                createConnectedAccount({
                  logo: 'brand/apple',
                  title: 'Apple account',
                  meta: connected.includes('apple') ? `Connected as ${user.email}` : 'Sign in with your Apple ID',
                  connected: connected.includes('apple'),
                  onConnect: () => {
                    update({ view: { ...state.view, appleConnected: true } })
                    refresh()
                    toast('Apple account connected', { description: 'You can sign in with it now.' })
                  }
                })
              ),
              h(
                'div',
                'pt-row pt-gap-3 pt-row--wrap',
                {},
                createButton({ label: 'Change password', leftIcon: 'key', ...gray, onclick: changePassword }),
                createButton({
                  label: 'Sign out of all devices',
                  leftIcon: 'arrow-left-start-on-rectangle',
                  ...gray,
                  onclick: () =>
                    modal({
                      title: 'Sign out of all devices?',
                      content: [paragraph('You stay signed in on this device. On every other device you need to sign in again.')],
                      right: [
                        cancelButton(),
                        {
                          label: 'Sign out everywhere',
                          type: 'destructive',
                          onclick: (event, dialog) => {
                            dialog.close()
                            toast('Signed out of other devices', { description: 'You are still signed in here.' })
                          }
                        }
                      ]
                    })
                })
              )
            ]
          }),
          createCard({ title: 'Email notifications', description: 'In-app notifications always stay on.', content: boxes })
        ],
        createCard({
          title: 'Your access',
          content: lines([
            ['Company', state.company.name],
            ['Team role', state.role],
            ['Materials', state.role === 'Org Admin' ? 'All' : '3']
          ])
        }),
        380
      )
    ]
  })
  check()
  return node
}

const defaults = () => ({
  'Certificate expiry and renewal reminders': true,
  'Standard updates that affect my materials': true,
  'AI analysis finished': true,
  'Weekly summary': false
})

const productTypes = ['Structural steel', 'Steel sheet piling', 'Fasteners', 'Hollow sections', 'Precast concrete', 'Facade systems']

const productPicker = (chosen, onChange) => {
  let current = [...chosen]
  const input = createInput({ label: 'Product types', placeholder: 'Search product types', rightIcon: 'chevron-down' })
  const field = input.querySelector('.ss-field')
  const control = field.querySelector('input')
  const menu = createDropdown({ label: 'Product types' })
  menu.classList.add('pt-picker__menu')
  menu.hidden = true
  const holder = h('div', 'pt-picker')
  const tags = h('div', 'pt-row pt-row--wrap pt-gap-2')
  field.replaceWith(holder)
  holder.append(field, menu)
  holder.after(tags)
  const change = (next) => {
    current = next
    draw()
    onChange()
  }
  const fill = () => {
    const query = control.value.trim().toLowerCase()
    const found = productTypes.filter((label) => label.toLowerCase().includes(query))
    menu.replaceChildren(
      ...(found.length
        ? found.map((label) =>
            createActionItem({
              label,
              icon: null,
              checkbox: true,
              checked: current.includes(label),
              onSelect: () => change(current.includes(label) ? current.filter((item) => item !== label) : [...current, label])
            })
          )
        : [text('sm-normal', 'secondary', 'No product types found.')])
    )
  }
  const draw = () =>
    tags.replaceChildren(
      ...current.map((label) => createBadge({ label, style: 'outlined', onRemove: () => change(current.filter((item) => item !== label)) }))
    )
  field.addEventListener('click', () => {
    fill()
    menu.hidden = false
  })
  control.addEventListener('input', () => {
    fill()
    menu.hidden = false
  })
  control.addEventListener('keydown', (event) => event.key === 'Escape' && (menu.hidden = true))
  holder.addEventListener('focusout', (event) => {
    if (!event.relatedTarget || !holder.contains(event.relatedTarget)) menu.hidden = true
  })
  menu.addEventListener('mousedown', (event) => event.preventDefault())
  draw()
  return { node: input, chosen: () => current }
}

const company = () => {
  const { company: saved } = state
  const heading = createPageHeading({ title: 'Company', primary: { label: 'Save changes', onclick: () => save() } })
  const button = saveButton(heading)
  const fields = {
    name: createInput({ label: 'Company name', value: saved.name }),
    country: selectInput({
      label: 'Country',
      value: saved.country,
      options: ['United States', 'Canada', 'Germany', 'Poland', 'United Kingdom'],
      onChange: () => check()
    }),
    tax: createInput({ label: 'Tax ID', value: saved.tax }),
    address: createInput({ label: 'Address', value: saved.address })
  }
  const products = productPicker(saved.products, () => check())
  const read = () => Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, valueOf(input)]))
  const check = () => {
    const values = read()
    button.disabled = Object.keys(values).every((key) => values[key] === saved[key]) && products.chosen().join() === saved.products.join()
  }
  Object.values(fields).forEach((input) => input.addEventListener('input', check))
  const save = () => {
    const values = read()
    const empty = Object.keys(values).filter((key) => !values[key])
    const names = { name: 'a company name', tax: 'a tax ID', address: 'an address' }
    empty.forEach((key) => setError(fields[key], `Enter ${names[key]}.`))
    if (empty.length) return
    busy(button, () => {
      update({ company: { ...values, products: products.chosen() } })
      refresh()
      toast('Changes saved')
    })
  }
  return page({
    breadcrumbs: [['Settings'], ['Company']],
    askAi: 'How do I change my company details?',
    content: [
      heading,
      columns(
        [
          createCard({
            title: 'Company details',
            description: 'Appears on every evidence pack, on submissions to certification bodies and on invoices.',
            content: [fields.name, pair(fields.country, fields.tax), fields.address]
          }),
          createCard({ title: 'What you make', description: 'We use it to suggest standards when you add a material.', content: products.node })
        ],
        [
          createCard({
            title: 'Where this appears',
            content: lines([
              ['Evidence packs and submissions', '', { icon: 'document-text' }],
              ['Certificates issued to you', '', { icon: 'shield-check' }],
              ['Invoices and receipts', '', { icon: 'credit-card' }],
              ['Standard suggestions for new materials', '', { icon: 'light-bulb' }]
            ])
          }),
          createCard({
            title: 'Plants',
            description: 'Production sites certified separately. Available on Enterprise.',
            content: h(
              'div',
              'pt-row',
              {},
              createButton({ label: 'Talk to sales', rightIcon: 'arrow-right', type: 'gray', importance: 'outlined', onclick: talkToSales })
            )
          })
        ],
        380
      )
    ]
  })
}

const setTeam = (changes) => {
  update({ team: { ...state.team, ...changes } })
  refresh()
}

const roleNames = ['Org Admin', 'Compliance Manager', 'Technical Contributor']

const changeRole = (member) => {
  let role = member.role
  const picker = materialPicker({
    value: activeMaterials()
      .slice(0, Number(member.materials) || 0)
      .map(({ name }) => name),
    helper: 'Technical Contributors see only the materials you choose.'
  })
  picker.node.hidden = role !== 'Technical Contributor'
  const help = [
    'Everything above plus team, plan and billing.',
    'Owns materials, fixes issues, submits and pays.',
    "Uploads files to the materials you choose. Can't submit or pay."
  ]
  modal({
    title: `Change role for ${member.name}`,
    content: [
      ...roleNames.map((label, index) =>
        createRadio({
          label,
          help: help[index],
          name: 'member-role',
          checked: label === role,
          onchange: () => {
            role = label
            picker.node.hidden = role !== 'Technical Contributor'
          }
        })
      ),
      picker.node
    ],
    right: [
      cancelButton(),
      {
        label: 'Save changes',
        onclick: (button, dialog) => {
          const contributor = role === 'Technical Contributor'
          if (contributor && !picker.chosen().length) return setError(picker.node, 'Choose at least one material.')
          dialog.close()
          setTeam({
            members: state.team.members.map((item) =>
              item.name === member.name ? { ...item, role, materials: contributor ? String(picker.chosen().length) : 'All' } : item
            )
          })
          toast('Role changed', { description: `${member.name} is ${role === 'Org Admin' ? 'an' : 'a'} ${role} now.` })
        }
      }
    ]
  })
}

const removeMember = (member) => {
  const [first] = member.name.split(' ')
  modal({
    title: `Remove ${member.name} from the team?`,
    content: [paragraph(`${first} loses access to all materials right away. You can invite them again later.`)],
    right: [
      cancelButton(),
      {
        label: 'Remove member',
        leftIcon: 'trash',
        type: 'destructive',
        onclick: (button, dialog) => {
          dialog.close()
          setTeam({ members: state.team.members.filter(({ name }) => name !== member.name) })
          toast('Member removed', { description: `${member.name} no longer has access.` })
        }
      }
    ]
  })
}

const teamTables = {
  members: () => ({
    title: 'Team members',
    searchLabel: 'Search by name or email',
    noun: 'members',
    items: () => state.team.members,
    search: ({ name, role }) => `${name} ${role} ${name.toLowerCase().replace(' ', '.')}@northbeam-steel.com`,
    filters: [{ key: 'role', label: 'Role', options: roleNames, value: ({ role }) => role }],
    date: { label: 'Last active', value: ({ date }) => date },
    columns: [
      { label: 'Member' },
      { label: 'Role', width: '190px' },
      { label: 'Materials', width: '120px' },
      { label: 'Last active', width: '120px' },
      { label: '', width: '56px' }
    ],
    row: (member) => ({
      cells: [
        { type: 'user', text: `${member.name}${member.you ? ' (you)' : ''}`, avatar: { name: member.name, src: member.you ? state.user.photo : '' } },
        { type: 'badge', badge: { label: member.role } },
        member.materials,
        member.active,
        {
          type: 'actions',
          nodes: [
            rowMenu(
              `Actions for ${member.name}`,
              member.you
                ? [{ label: 'Edit my profile', icon: 'user', onSelect: () => go('/settings/profile') }]
                : [
                    { label: 'Change role', icon: 'shield-check', onSelect: () => changeRole(member) },
                    { label: 'Remove member', icon: 'trash', type: 'destructive', onSelect: () => removeMember(member) }
                  ]
            )
          ]
        }
      ]
    })
  }),
  invites: () => ({
    title: 'Pending invites',
    searchLabel: 'Search by email',
    noun: 'invites',
    items: () => state.team.invites,
    search: ({ email, role }) => `${email} ${role}`,
    filters: [{ key: 'role', label: 'Role', options: roleNames, value: ({ role }) => role }],
    columns: [
      { label: 'Email' },
      { label: 'Role', width: '190px' },
      { label: 'Materials', width: '120px' },
      { label: 'Sent', width: '120px' },
      { label: '', width: '56px' }
    ],
    row: (invite) => ({
      cells: [
        { text: invite.email, icon: 'envelope' },
        { type: 'badge', badge: { label: invite.role } },
        String(invite.materials),
        invite.sent,
        {
          type: 'actions',
          nodes: [
            rowMenu(`Actions for ${invite.email}`, [
              { label: 'Send again', icon: 'envelope', onSelect: () => toast('Invite sent again', { description: `${invite.email} gets a new email.` }) },
              {
                label: 'Cancel invite',
                icon: 'trash',
                type: 'destructive',
                onSelect: () =>
                  confirm({
                    title: 'Cancel this invite?',
                    description: `The link in the email to ${invite.email} stops working.`,
                    destructive: true,
                    cancelLabel: 'Keep invite',
                    confirmLabel: 'Cancel invite',
                    onConfirm: () => {
                      const before = state.team.invites
                      setTeam({ invites: before.filter((item) => item !== invite && item.email !== invite.email) })
                      toastWithUndo('Invite canceled', () => setTeam({ invites: before }))
                    }
                  })
              }
            ])
          ]
        }
      ]
    })
  }),
  links: () => ({
    title: 'Upload links',
    searchLabel: 'Search by lab or material',
    noun: 'links',
    items: () => state.team.links,
    search: ({ name, material, status }) => `${name} ${material} ${status}`,
    filters: [{ key: 'status', label: 'Status', options: ['Active', 'Used'], value: ({ status }) => status }],
    columns: [
      { label: 'Lab or company' },
      { label: 'Materials', width: '230px' },
      { label: 'Status', width: '110px' },
      { label: 'Expires', width: '100px' },
      { label: '', width: '56px' }
    ],
    row: (link) => ({
      cells: [
        { text: link.name, icon: 'link' },
        link.material,
        { type: 'badge', badge: { label: link.status, theme: link.status === 'Active' ? 'green' : 'gray' } },
        link.expires,
        {
          type: 'actions',
          nodes: [
            rowMenu(`Actions for ${link.name}`, [
              link.status === 'Active' && {
                label: 'Copy link',
                icon: 'link',
                onSelect: () => {
                  copy('https://specsure.com/u/8K2F')
                  toast('Upload link copied')
                }
              },
              {
                label: 'Delete link',
                icon: 'trash',
                type: 'destructive',
                onSelect: () => {
                  const before = state.team.links
                  setTeam({ links: before.filter((item) => item !== link && item.name !== link.name) })
                  toastWithUndo('Upload link deleted', () => setTeam({ links: before }))
                }
              }
            ])
          ]
        }
      ]
    })
  })
}

const team = () => {
  const keys = ['members', 'invites', 'links']
  const tab = state.view.teamTab ?? 'members'
  const labels = { members: 'Members', invites: 'Pending invites', links: 'Upload links' }
  const table = teamTables[tab]()
  const empty = {
    invites: ['No pending invites', 'Everyone you invited has joined.'],
    links: ['No upload links', 'Create a one-time link when a lab needs to send you a report.']
  }[tab]
  const role = (name, value, glyph) => [name, value, { icon: glyph, alignment: 'vertical' }]
  return page({
    breadcrumbs: [['Settings'], ['Team & roles']],
    askAi: 'What can a Technical Contributor do?',
    content: [
      createPageHeading({
        title: 'Team & roles',
        primary: { label: 'Invite member', leftIcon: 'plus', onclick: () => inviteDialog({ onInvite: () => (state.view.teamTab = 'invites') }) }
      }),
      createTabs({
        label: 'Team',
        items: keys.map((key) => ({ label: labels[key], badge: String(state.team[key].length), selected: key === tab })),
        onChange: (index) => {
          update({ view: { ...state.view, teamTab: keys[index] } })
          refresh()
        }
      }),
      columns(
        createCard({
          content: state.team[tab].length
            ? dataTable({ name: `team-${tab}`, minWidth: 680, ...table })
            : createEmptyState({ title: empty[0], description: empty[1] })
        }),
        [
          createCard({
            title: 'Roles',
            content: [
              role('Org Admin', 'Manages the team, plan and billing. Can do everything a Compliance Manager does.', 'shield-check'),
              role('Compliance Manager', 'Owns materials from creation to certificate: fixes issues, submits and pays.', 'document-check'),
              role('Technical Contributor', "Uploads drawings, specs and test reports to assigned materials. Can't submit or pay.", 'arrow-up-tray')
            ].map(([title, value, options]) => createInfoLine({ title, value, ...options }))
          }),
          createCard({
            title: 'External labs',
            description: 'Send a one-time upload link instead of adding a lab to your team.',
            content: h(
              'div',
              'pt-row',
              {},
              createButton({ label: 'Create upload link', leftIcon: 'paper-clip', type: 'gray', importance: 'outlined', size: 'sm', onclick: uploadLinkDialog })
            )
          })
        ],
        360
      )
    ]
  })
}

const plans = [
  ['Free', '€0', ['1 material', '1 full AI analysis', 'Just you']],
  ['Pro', '€199 / month', ['Unlimited materials', '20 AI analyses per month', 'Up to 10 team members', 'Certificate and standard monitoring']],
  ['Enterprise', 'Custom price', ['Custom AI quotas', 'Several plants', 'Single sign-on']]
]

export const payForPro = () => {
  const form = cardForm({ number: '4242 4242 4242 4242', expiry: '12 / 28', cvc: '123', size: 'middle' })
  modal({
    title: 'Upgrade to Pro',
    description: '€199 per month, billed monthly. You can cancel any time.',
    content: form.nodes,
    right: [
      cancelButton(),
      {
        label: 'Pay €199.00',
        leftIcon: 'lock-closed',
        onclick: (button, dialog) => {
          if (!form.check()) return
          busy(button, () => {
            if (form.number() === '4000000000000002')
              return setError(form.nodes[0], 'Your card was declined. Nothing was charged. Try another card.')
            dialog.close()
            update({ account: 'pro', usage: { ...state.usage, used: 1 } })
            refresh()
            toast("You're on Pro now", { description: 'Unlimited materials and 20 AI analyses per month.' })
          })
        }
      }
    ]
  })
}

const changePlan = () => {
  const current = state.account === 'pro' ? 'Pro' : 'Free'
  const card = ([name, price, features]) => {
    const own = name === current
    const act = {
      Free: () => {
        dialog.close()
        confirm({
          title: 'Move to the Free plan?',
          description: 'Pro stays active until Dec 1, 2026. After that you keep 1 material and can see the rest without editing.',
          destructive: true,
          cancelLabel: 'Keep Pro',
          confirmLabel: 'Move to Free',
          onConfirm: () => toast('Plan changes on Dec 1', { description: 'You can use Pro until then.' })
        })
      },
      Pro: () => {
        dialog.close()
        payForPro()
      },
      Enterprise: () => {
        dialog.close()
        talkToSales()
      }
    }[name]
    return createCard({
      title: name,
      description: price,
      content: [
        stack(3, ...features.map((title) => createInfoLine({ title, icon: 'check' }))),
        createButton({
          label: own ? 'Current plan' : { Free: 'Move to Free', Pro: 'Upgrade to Pro', Enterprise: 'Talk to sales' }[name],
          type: name === 'Pro' ? 'primary' : 'gray',
          importance: name === 'Pro' && !own ? 'filled' : 'outlined',
          size: 'sm',
          disabled: own,
          onclick: act
        })
      ]
    })
  }
  const dialog = modal({
    size: 800,
    title: 'Compare plans',
    description: 'All plans include every standard in the catalog.',
    content: [h('div', 'pt-plans', {}, ...plans.map(card))],
    right: [{ label: 'Close', type: 'gray', importance: 'outlined' }]
  })
}

const plan = () => {
  const { used, total, extra } = state.usage
  const pro = state.account === 'pro'
  const left = Math.max(total - used, 0)
  const warn = pro && used / total >= 0.8
  const uses = [
    ['wb-240', 'WB-240 Welded steel beam', 4, 'Today'],
    ['heb-300', 'HEB-300 Hot-rolled beam', 3, 'Yesterday'],
    ['cp-12', 'CP-12 Connection plate', 2, 'Nov 18'],
    ['rhs-120', 'RHS-120 Hollow section', 2, 'Nov 10'],
    ['ab-16', 'AB-16 Anchor bolt set', 1, 'Nov 3']
  ]
  const free = state.account === 'trial' ? 1 : 0
  const pack = (title, price, id) =>
    createCard({
      title,
      description: `${price}, valid for 12 months`,
      content: h(
        'div',
        'pt-row',
        {},
        createButton({
          label: 'Buy pack',
          leftIcon: 'shopping-cart',
          type: 'gray',
          importance: 'outlined',
          size: 'sm',
          disabled: !pro,
          onclick: () => {
            update({ view: { ...state.view, pack: id, checkout: 'form' } })
            go('/settings/plan/credits')
          }
        })
      )
    })
  const summary = pro ? (warn ? `${used} of ${total} used, ${left} left until Dec 1` : `${used} of ${total} used, renews on Dec 1`) : `${free} of 1 free analysis used`
  return page({
    breadcrumbs: [['Settings'], ['Plan & AI usage']],
    askAi: 'How many AI credits do I have left?',
    content: [
      createPageHeading({ title: 'Plan & AI usage', secondary: { label: 'Compare plans', leftIcon: 'squares-2x2', onclick: changePlan } }),
      warn &&
        !state.view.planAlertClosed &&
        createAlert({
          severity: 'warning',
          title: `You've used ${used} of ${total} AI analyses this month`,
          description: `${left} left until Dec 1. Buy a credit pack or upgrade, so new files don't wait in a queue.`,
          action: { type: 'primary', importance: 'filled', label: 'Buy credit pack', leftIcon: 'shopping-cart' },
          onAction: () => go('/settings/plan/credits'),
          onClose: () => update({ view: { ...state.view, planAlertClosed: true } })
        }),
      columns(
        [
          createCard({
            title: 'AI analyses this month',
            content: [
              stack(
                2,
                text('lg-semibold', 'primary', summary),
                createProgress({ value: pro ? (used / total) * 100 : free * 100, label: 'AI analyses used' }),
                paragraph("We'll warn you at 80%. A running analysis is never cut off. If you run out, the remaining files wait in a queue.")
              ),
              pro || free
                ? createTable({
                    caption: 'AI analyses by material',
                    minWidth: 560,
                    columns: [{ label: 'Material' }, { label: 'Analyses', width: '120px' }, { label: 'Last run', width: '140px' }],
                    rows: (pro ? uses : [[...uses[0].slice(0, 2), 1, 'Today']]).map(([id, name, count, last]) => ({
                      onOpen: () => go(`/materials/${id}`),
                      cells: [{ text: name, icon: 'cube' }, String(count), last]
                    }))
                  })
                : null
            ].filter(Boolean)
          }),
          createCard({
            title: 'Credit packs',
            description: 'Extra analyses on top of your monthly quota. Used only after the quota runs out.',
            content: h('div', 'pt-row pt-gap-3 pt-fill pt-row--top', {}, pack('+10 analyses', '€49', '10'), pack('+50 analyses', '€199', '50'))
          })
        ],
        [
          createCard({
            title: 'Current plan',
            content: [
              lines(
                pro
                  ? [
                      ['Plan', 'Pro'],
                      ['Price', '€199 / month, billed monthly'],
                      ['Materials', `${activeMaterials().length}, unlimited`],
                      ['AI analyses', '20 per month'],
                      ...(extra ? [['Credit packs', `${extra} analyses left`]] : []),
                      ['Team members', `${state.team.members.length} of 10`],
                      ['Renews', 'Dec 1, 2026']
                    ]
                  : [
                      ['Plan', 'Free'],
                      ['Price', '€0'],
                      ['Materials', `${activeMaterials().length} of 1`],
                      ['AI analyses', '1 included'],
                      ['Team members', 'Just you']
                    ]
              ),
              h(
                'div',
                'pt-row',
                {},
                pro
                  ? createButton({ label: 'Change plan', leftIcon: 'pencil-square', type: 'gray', importance: 'outlined', size: 'sm', onclick: changePlan })
                  : createButton({ label: 'Upgrade to Pro', leftIcon: 'arrow-up-circle', size: 'sm', onclick: payForPro })
              )
            ]
          }),
          createCard({
            title: 'Several plants or SSO?',
            description: 'Enterprise adds custom AI quotas, multiple plants and single sign-on.',
            content: h(
              'div',
              'pt-row',
              {},
              createButton({ label: 'Talk to sales', rightIcon: 'arrow-right', type: 'gray', importance: 'text', size: 'sm', onclick: talkToSales })
            )
          })
        ],
        360
      )
    ].filter(Boolean)
  })
}

const packs = { 10: ['+10 analyses', 49], 50: ['+50 analyses', 199] }

const credits = () => {
  const id = state.view.pack ?? '10'
  const step = state.view.checkout ?? 'form'
  const price = packs[id][1]
  const sum = `€${price}.00`
  const totals = lines([
    ['Subtotal', sum],
    ['Tax', '€0.00'],
    ['Total', sum]
  ])
  const shell = (heading, content) =>
    page({
      breadcrumbs: [['Settings'], ['Plan & AI usage', '/settings/plan'], ['Buy credit pack']],
      askAi: { form: 'Which credit pack fits my team?', declined: 'Why did my payment fail?', done: 'How many credits do I have now?' }[step],
      content: [createPageHeading(heading), content]
    })
  if (step === 'done')
    return shell(
      { title: 'Buy credit pack', description: `We sent the receipt to ${state.user.email}.` },
      columns(
        createCard({
          content: createEmptyState({
            title: 'Payment successful',
            description: `${id} AI analyses have been added to your account. You can keep working on your materials.`,
            mascot: 'success',
            wide: true,
            actions: [
              createButton({
                label: 'Back to Plan & AI usage',
                leftIcon: 'arrow-left',
                size: 'sm',
                onclick: () => {
                  update({ view: { ...state.view, checkout: 'form' } })
                  go('/settings/plan')
                }
              }),
              createButton({ label: 'Download receipt', leftIcon: 'arrow-down-tray', type: 'gray', importance: 'outlined', size: 'sm', onclick: () => toast('Receipt downloaded') })
            ]
          })
        }),
        createCard({ title: 'Order summary', content: [totals, paragraph('Credit pack analyses are used only after your monthly quota runs out.')] }),
        380
      )
    )
  const declined = step === 'declined'
  const form = cardForm({ number: declined ? '4000 0000 0000 0002' : '4242 4242 4242 4242', expiry: '12 / 28', cvc: '123' })
  const pay = createButton({ label: `Pay ${sum}`, leftIcon: 'lock-closed' })
  const charge = () =>
    busy(pay, () => {
      if (path() !== '/settings/plan/credits') return
      const good = form.number() !== '4000000000000002'
      update({
        usage: good ? { ...state.usage, extra: state.usage.extra + Number(id) } : state.usage,
        view: { ...state.view, checkout: good ? 'done' : 'declined', planAlertClosed: false }
      })
      refresh()
      scrollTo(0, 0)
    }, 1300)
  pay.addEventListener('click', () => form.check() && charge())
  return shell(
    declined
      ? { title: 'Buy a credit pack', description: 'Extra AI analyses on top of your monthly quota. They are used only after the quota runs out.' }
      : { title: 'Buy a credit pack' },
    columns(
      [
        declined &&
          createAlert({
            severity: 'error',
            title: 'Your card was declined',
            description: 'Nothing was charged. Try another card or contact your bank.',
            closable: false
          }),
        createCard({
          title: 'Payment details',
          description: 'Payments are processed securely by Stripe. SpecSure never stores your card number.',
          content: [
            ...form.nodes,
            createCheckbox({ label: 'Save this card for future payments', checked: true }),
            ...wallets(() => {
              form.nodes[0].querySelector('input').value = '4242 4242 4242 4242'
              charge()
            }),
            actions(backButton('Cancel', () => go('/settings/plan'), { size: 'base' }), pay)
          ]
        })
      ].filter(Boolean),
      createCard({
        title: 'Order summary',
        content: [
          ...Object.entries(packs).map(([key, [label, amount]]) =>
            createRadio({
              label,
              help: `€${amount}, valid for 12 months`,
              name: 'pack',
              checked: key === id,
              onchange: () => {
                update({ view: { ...state.view, pack: key } })
                refresh()
              }
            })
          ),
          totals,
          paragraph('Analyses are added right after payment. You get a receipt by email.')
        ]
      }),
      380
    )
  )
}

const updateCard = () => {
  const form = cardForm({ address: false, size: 'middle' })
  modal({
    title: 'Update card',
    description: 'We use the new card for your plan, credit packs and certification fees.',
    content: form.nodes,
    right: [
      cancelButton(),
      {
        label: 'Save card',
        leftIcon: 'lock-closed',
        onclick: (button, dialog) => {
          if (!form.check()) return
          busy(button, () => {
            const last = form.number().slice(-4)
            dialog.close()
            update({ payment: { ...state.payment, card: `Visa ending in ${last}`, expires: valueOf(form.nodes[1].children[0]).replaceAll(' ', ''), failed: false } })
            refresh()
            toast('Card updated', { description: 'We use this card for the next payment.' })
          })
        }
      }
    ]
  })
}

const editBilling = () => {
  const { billing } = state
  const labels = { company: 'Company', vat: 'EU VAT ID', address: 'Address', email: 'Invoices sent to' }
  const fields = Object.fromEntries(Object.entries(labels).map(([key, label]) => [key, createInput({ size: 'middle', label, value: billing[key] })]))
  modal({
    title: 'Edit billing details',
    content: Object.values(fields),
    right: [
      cancelButton(),
      {
        label: 'Save changes',
        onclick: (button, dialog) => {
          const empty = Object.values(fields).filter((input) => !valueOf(input))
          empty.forEach((input) => setError(input, 'Fill in this field.'))
          if (empty.length) return
          if (!isEmail(valueOf(fields.email))) return setError(fields.email, 'Enter a valid email.')
          update({ billing: Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, valueOf(input)])) })
          dialog.close()
          refresh()
          toast('Changes saved')
        }
      }
    ]
  })
}

const billing = () => {
  const { payment, billing: details } = state
  const invoices = [
    payment.failed
      ? ['Dec 1, 2026', 'Pro plan, December', '€199.00', 'Failed']
      : ['Nov 18, 2026', 'Certification fee for CP-12 Connection plate (CertiBuild Europe)', '€2,400.00', 'Paid'],
    ['Nov 1, 2026', 'Pro plan, November', '€199.00', 'Paid'],
    ['Oct 14, 2026', 'Credit pack +10 analyses', '€49.00', 'Paid'],
    ['Oct 1, 2026', 'Pro plan, October', '€199.00', 'Paid'],
    ['Sep 1, 2026', 'Pro plan, September', '€199.00', 'Paid']
  ]
  const info = (title, value, options) => createInfoLine({ title, value, icon: null, alignment: 'vertical', ...options })
  return page({
    breadcrumbs: [['Settings'], ['Billing']],
    askAi: payment.failed ? 'Why did my payment fail?' : 'When is my next invoice?',
    content: [
      createPageHeading({ title: 'Billing', description: 'Payment method, billing details and invoices for your plan, credit packs and certification fees.' }),
      payment.failed &&
        createAlert({
          severity: 'error',
          title: "Your last payment didn't go through",
          description: `We couldn't charge the ${payment.card} for the December Pro plan (€199.00). Update your card by Dec 8 to keep AI analyses and monitoring running.`,
          action: { type: 'primary', importance: 'filled', label: 'Update card', leftIcon: 'credit-card' },
          onAction: updateCard,
          closable: false
        }),
      columns(
        createCard({
          title: 'Invoices',
          action: { label: 'Download all', leftIcon: 'arrow-down-tray' },
          onAction: () => toast('5 invoices downloaded'),
          content: createTable({
            caption: 'Invoices',
            minWidth: 660,
            columns: [
              { label: 'Date', width: '130px' },
              { label: 'Description' },
              { label: 'Amount', width: '110px' },
              { label: 'Status', width: '90px' },
              { label: '', width: '56px' }
            ],
            rows: invoices.map(([date, title, amount, status]) => ({
              cells: [
                date,
                title,
                amount,
                { type: 'badge', badge: badge(status) },
                {
                  type: 'actions',
                  actions: [{ icon: 'arrow-down-tray', label: `Download invoice, ${date}`, onclick: () => toast('Invoice downloaded', { description: title }) }]
                }
              ]
            }))
          })
        }),
        [
          createCard({
            title: 'Payment method',
            action: { label: 'Change', rightIcon: 'arrow-right' },
            onAction: updateCard,
            content: info(payment.card, `Expires ${payment.expires}, charged on the 1st of each month`, { icon: 'credit-card' })
          }),
          createCard({
            title: 'Billing details',
            action: { label: 'Edit', rightIcon: 'arrow-right' },
            onAction: editBilling,
            content: [
              info('Company', details.company),
              info('EU VAT ID', details.vat, { copy: true }),
              info('Address', details.address),
              info('Invoices sent to', details.email)
            ]
          }),
          createCommunication({
            title: 'About certification fees',
            description:
              'Each certification body sets its own fee. It covers the first review and one revision; SpecSure adds a fixed platform fee per case. You always see the breakdown before you pay.'
          })
        ],
        360
      )
    ].filter(Boolean)
  })
}

const reason = 'Only the Org Admin can manage it. Ask Emily Carter if you need a change.'
route('/settings', profile)
route('/settings/profile', profile)
route('/settings/company', company)
route('/settings/team', admin('Team & roles', reason, team))
route('/settings/plan', admin('Plan & AI usage', reason, plan))
route('/settings/plan/credits', admin('Plan & AI usage', reason, credits))
route('/settings/billing', admin('Billing', 'Only the Org Admin can see billing and invoices. Ask Emily Carter if you need an invoice.', billing))

states('/settings/profile', () => [
  { label: 'Initials', active: () => !state.user.photo, apply: () => update({ user: { ...state.user, photo: '' } }) },
  { label: 'Photo added', active: () => Boolean(state.user.photo), apply: () => update({ user: { ...state.user, photo: samplePhoto } }) }
])
const teamState = (label, tab, invites = true) => ({
  label,
  active: () => (state.view.teamTab ?? 'members') === tab && Boolean(state.team.invites.length) === invites,
  apply: () => update({ team: { ...initialState().team, ...(invites ? {} : { invites: [] }) }, view: { ...state.view, teamTab: tab } })
})
states('/settings/team', () => [
  teamState('Members', 'members'),
  teamState('Pending invites', 'invites'),
  teamState('No pending invites', 'invites', false),
  teamState('Upload links', 'links')
])
const planState = (label, account, used, extra = 0) => ({
  label,
  active: () => state.account === account && (account !== 'pro' || (state.usage.used === used && state.usage.extra === extra)),
  apply: () => update({ account, usage: { ...state.usage, used, extra }, view: { ...state.view, planAlertClosed: false } })
})
states('/settings/plan', () => [
  planState('Pro, 12 of 20 used', 'pro', 12),
  planState('Pro, 85% used', 'pro', 17),
  planState('Pro, all used', 'pro', 20),
  planState('Free, before the first analysis', 'new', 12),
  planState('Free, analysis used', 'trial', 12)
])
const checkout = (label, name) => ({
  label,
  active: () => (state.view.checkout ?? 'form') === name,
  apply: () => update({ account: 'pro', view: { ...state.view, checkout: name } })
})
states('/settings/plan/credits', () => [checkout('Payment form', 'form'), checkout('Card declined', 'declined'), checkout('Payment successful', 'done')])
states('/settings/billing', () => {
  const at = (label, role, failed) => ({
    label,
    active: () => state.role === role && (role !== 'Org Admin' || state.payment.failed === failed),
    apply: () => update({ role, payment: { ...state.payment, failed } })
  })
  return [
    at('Everything paid', 'Org Admin', false),
    at('Payment failed', 'Org Admin', true),
    at('No access, Technical Contributor', 'Technical Contributor', false)
  ]
})
