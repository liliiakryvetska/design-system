import { createBadge } from '../../src/components/badge/badge.js'
import { createButton } from '../../src/components/button/button.js'
import { createDivider } from '../../src/components/auth/auth.js'
import { createDocumentPreview, createDropzone, createFileRow } from '../../src/components/file/file.js'
import { createMenuItem, createDropdown } from '../../src/components/dropdown/dropdown.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createInput, createLabel } from '../../src/components/input/input.js'
import { createRadio } from '../../src/components/radio/radio.js'
import { h } from '../../src/utils/dom.js'
import { certificateOf } from '../app/materials.js'
import { go, refresh } from '../app/router.js'
import { activeMaterials } from '../app/shell.js'
import { state, update } from '../app/store.js'
import { busy, cancelButton, isEmail, modal, row, setError, stack, text, toast, uploadTimer, valueOf } from '../app/ui.js'
import { badge } from '../data/badges.js'
import { newMaterial } from '../data/materials.js'

export const copy = (value) => navigator.clipboard?.writeText(value).catch(() => {})

export const freeLimitDialog = () => {
  const benefits = h(
    'div',
    'pt-benefits pt-promo',
    {},
    ...[
      'Unlimited materials and monthly AI analyses',
      'Ask AI with sources, revision diff and team access',
      'Certificate and standard monitoring after certification'
    ].map((title) => createInfoLine({ title, icon: 'solid/check-circle' }))
  )
  modal({
    title: "You've used your free material",
    description: 'The Free plan includes 1 material with a full AI analysis. Upgrade to add more.',
    content: [benefits],
    right: [
      cancelButton('Not now'),
      {
        label: 'Upgrade to Pro',
        leftIcon: 'arrow-up-circle',
        onclick: (button, dialog) => {
          dialog.close()
          go('/settings/plan')
        }
      }
    ]
  })
}

export const materialPicker = ({ value = [], helper, onChange }) => {
  let chosen = [...value]
  const input = createInput({ size: 'middle', label: 'Materials', placeholder: 'Search materials', rightIcon: 'chevron-down', helper })
  const control = input.querySelector('input')
  const field = input.querySelector('.ss-field')
  const tags = h('div', 'pt-row pt-row--wrap pt-gap-2')
  const menu = createDropdown({ label: 'Materials' })
  menu.classList.add('pt-picker__menu')
  menu.hidden = true
  const holder = h('div', 'pt-picker')
  field.replaceWith(holder)
  holder.append(field, menu)
  holder.after(tags)

  const draw = () => {
    tags.replaceChildren(
      ...chosen.map((name) =>
        createBadge({
          label: name,
          icon: 'cube',
          style: 'outlined',
          onRemove: () => {
            chosen = chosen.filter((item) => item !== name)
            draw()
          }
        })
      )
    )
    tags.hidden = !chosen.length
    onChange?.(chosen)
    fill()
  }
  const fill = () => {
    const query = control.value.trim().toLowerCase()
    const found = activeMaterials()
      .filter(({ name, standard }) => `${name} ${standard}`.toLowerCase().includes(query))
      .slice(0, 4)
    menu.replaceChildren(
      ...(found.length
        ? found.map(({ name, standard }) =>
            createMenuItem({
              title: name,
              subtitle: standard,
              icon: 'cube',
              onSelect: () => {
                chosen = chosen.includes(name) ? chosen.filter((item) => item !== name) : [...chosen, name]
                control.value = ''
                draw()
                setError(input, '')
                menu.hidden = true
              }
            })
          )
        : [text('sm-normal', 'secondary', 'No materials found.')])
    )
  }
  control.addEventListener('input', () => {
    menu.hidden = false
    fill()
  })
  field.addEventListener('click', () => {
    fill()
    menu.hidden = false
  })
  control.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault()
      event.stopPropagation()
      menu.hidden = true
    }
  })
  holder.addEventListener('focusout', (event) => {
    if (!holder.contains(event.relatedTarget)) menu.hidden = true
  })
  draw()
  return { node: input, chosen: () => chosen }
}

const roles = [
  ['Org Admin', 'Everything above plus team, plan and billing.'],
  ['Compliance Manager', 'Owns materials, fixes issues, submits and pays.'],
  ['Technical Contributor', "Uploads files to the materials you choose. Can't submit or pay."]
]

export const inviteDialog = ({ material, onInvite } = {}) => {
  let role = 'Technical Contributor'
  const email = createInput({ size: 'middle', label: 'Work email', placeholder: 'name@company.com', value: '' })
  const picker = materialPicker({
    value: material ? [material.name] : [],
    helper: 'Technical Contributors see only the materials you choose.'
  })
  modal({
    title: 'Invite a team member',
    description: "They'll get an email to join Northbeam Steel on SpecSure.",
    content: [
      email,
      createLabel({ text: 'Role' }),
      ...roles.map(([label, help]) =>
        createRadio({
          label,
          help,
          name: 'invite-role',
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
        label: 'Send invite',
        leftIcon: 'envelope',
        onclick: (button, dialog) => {
          const value = valueOf(email)
          if (!isEmail(value)) return setError(email, value ? 'Enter a valid work email.' : 'Enter a work email.')
          if (role === 'Technical Contributor' && !picker.chosen().length) return setError(picker.node, 'Choose at least one material.')
          busy(button, () => {
            dialog.close()
            const invite = { email: value, role, materials: role === 'Technical Contributor' ? picker.chosen().length : 'All', sent: 'Just now', date: '2026-11-21' }
            update({ team: { ...state.team, invites: [invite, ...state.team.invites] } })
            onInvite?.()
            refresh()
            toast('Invite sent', { description: 'Your teammate gets an email with a link to join.' })
          })
        }
      }
    ]
  })
}

export const uploadLinkDialog = () => {
  const lab = createInput({ size: 'middle', label: 'Lab or company', placeholder: 'e.g. Steel Lab Pittsburgh', value: '' })
  const picker = materialPicker({ helper: 'The lab can upload files only to these materials.' })
  modal({
    title: 'Create upload link',
    description: 'A one-time link to upload files. The lab doesn’t need a SpecSure account.',
    content: [lab, picker.node],
    right: [
      cancelButton(),
      {
        label: 'Create and copy link',
        leftIcon: 'link',
        onclick: (button, dialog) => {
          if (!valueOf(lab)) return setError(lab, 'Enter who will use the link.')
          if (!picker.chosen().length) return setError(picker.node, 'Choose at least one material.')
          const link = { name: valueOf(lab), material: picker.chosen().join(', '), status: 'Active', expires: 'Nov 28', date: '2026-11-21' }
          update({ team: { ...state.team, links: [link, ...state.team.links] } })
          copy('https://specsure.com/u/8K2F')
          dialog.close()
          refresh()
          toast('Upload link created and copied')
        }
      }
    ]
  })
}

export const shareDialog = (material) => {
  const { number, until } = certificateOf(material)
  const url = `https://specsure.com/c/${number}`
  let people = ['jake.miller@harborbuild.com', 'tom.greaver@harborbuild.com']
  const link = createInput({ size: 'middle', label: 'Certificate link', value: url, readonly: true })
  const line = h(
    'div',
    'pt-row pt-gap-3 pt-row--bottom',
    {},
    link,
    createButton({
      label: 'Copy link',
      leftIcon: 'link',
      type: 'gray',
      importance: 'outlined',
      onclick: () => {
        copy(url)
        toast('Link copied', { description: 'Paste it anywhere to share the certificate.' })
      }
    })
  )
  link.classList.add('pt-grow')
  const emails = createInput({ size: 'middle', label: 'Send to', type: 'tags', tags: people, placeholder: 'Add an email', onTagsChange: (list) => (people = list) })
  const control = emails.querySelector('input')
  control.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Enter' && event.key !== ',') return
      const value = control.value.trim()
      if (!value) return
      if (!isEmail(value)) {
        event.preventDefault()
        event.stopImmediatePropagation()
        setError(emails, 'Enter a valid email.')
      } else if (event.key === ',') {
        event.preventDefault()
        control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
      }
    },
    true
  )
  modal({
    title: 'Share certificate',
    description: `${number} for ${material.name}`,
    content: [
      line,
      text('xs-normal', 'tertiary', 'The link opens the certificate as a web page. Anyone with the link can view and download it without signing in.'),
      createDivider({ label: 'or' }),
      emails,
      createInput({
        label: 'Message',
        type: 'textarea',
        size: 'middle',
        value: `Hi, here is the certificate for the ${material.name}. It is valid until ${until}.`
      })
    ],
    right: [
      cancelButton(),
      {
        label: 'Send email',
        leftIcon: 'envelope',
        onclick: (button, dialog) => {
          const last = control.value.trim()
          if (last && !isEmail(last)) return setError(emails, 'Enter a valid email.')
          const count = people.length + (last ? 1 : 0)
          if (!count) return setError(emails, 'Add at least one email.')
          busy(button, () => {
            dialog.close()
            toast(`Certificate sent to ${count} ${count === 1 ? 'person' : 'people'}`)
          })
        }
      }
    ]
  })
}

export const showInFileDialog = ({ clause, name, file }, details) => {
  const [first] = details.facts
  modal({
    size: 800,
    title: file,
    description: `Source for ${clause} ${name}`,
    content: [createDocumentPreview({ heading: name, highlight: first.join(': '), note: clause, page: 2, pages: 3 })],
    right: [
      { label: 'Download', leftIcon: 'arrow-down-tray', type: 'gray', importance: 'outlined', onclick: () => toast(`${file} downloaded`) },
      { label: 'Close' }
    ]
  })
}

export const importDialog = () => {
  let stop
  let ready = false
  const box = stack(3)
  const zone = createDropzone({
    title: 'Drop your catalog here or browse',
    helper: 'XLSX or CSV with a name, product code and standard for each material',
    button: 'Browse files',
    onBrowse: () => upload(),
    onFiles: () => upload()
  })
  const file = { name: 'Northbeam_catalog-2026.xlsx' }
  const show = (options) =>
    box.replaceChildren(
      createFileRow({
        ...file,
        ...options,
        onCancel: () => {
          stop()
          box.replaceChildren()
        }
      })
    )
  const upload = () => {
    stop?.()
    show({ meta: 'Uploading', status: 'uploading', progress: 10 })
    stop = uploadTimer(
      (progress) => show({ meta: 'Uploading', status: 'uploading', progress }),
      () => {
        ready = true
        show({ meta: '2 new materials found', badge: badge('Uploaded') })
        dialog.querySelector('.ss-modal__actions--right .ss-button--primary.ss-button--filled').disabled = false
      }
    )
  }
  const dialog = modal({
    title: 'Import catalog',
    description: 'Add many materials at once. Each one is saved as a draft, so you can add files later.',
    content: [zone, box],
    right: [
      cancelButton(),
      {
        label: 'Import materials',
        leftIcon: 'arrow-up-tray',
        disabled: true,
        onclick: (button, node) => {
          if (!ready) return
          busy(button, () => {
            const draft = (code, name, family, standard) => ({
              ...newMaterial({ code, name, standard, stage: 'draft', family, files: [] }),
              fresh: true,
              draft: { code, name, family, standard, description: `${name}, imported from the catalog.`, files: [], step: 'files' }
            })
            const list = [
              draft('UPN-180', 'UPN-180 Steel channel', 'Structural steel beams', 'EN 10025-2'),
              draft('FL-25', 'FL-25 Flat bar', 'Structural steel beams', 'EN 10025-2')
            ].filter(({ id }) => !state.materials.some((item) => item.id === id))
            update({ materials: [...list, ...state.materials] })
            node.close()
            refresh()
            toast('2 materials imported', { description: 'They are saved as drafts. Add files to start the AI analysis.' })
          })
        }
      }
    ]
  })
  dialog.addEventListener('close', () => stop?.())
}
