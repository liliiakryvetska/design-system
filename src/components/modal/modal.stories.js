import { stack, width } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { createInput } from '../input/input.js'
import { createConfirmation, createDrawer, createModal, createModalFooter, createSectionTitle, openModal } from './modal.js'

const button = (label, options) => createButton({ label, size: 'l', ...options })
const fields = () => [
  createInput({ label: 'Permit name', placeholder: 'Window replacement' }),
  createSectionTitle({ title: 'Location' }),
  createInput({ label: 'Address', placeholder: '1450 Brickell Avenue' })
]
const closing = (create) => {
  const cancel = button('Cancel', { importance: 'outlined' })
  const save = button('Save')
  const dialog = create([cancel, save])
  cancel.addEventListener('click', () => dialog.close('cancel'))
  save.addEventListener('click', () => dialog.close('save'))
  return dialog
}
const opener = (label, create) => {
  const trigger = createButton({ label, type: 'gray', importance: 'outlined', size: 'sm' })
  trigger.addEventListener('click', () => openModal(create()))
  return trigger
}
const preview = (dialog) => {
  dialog.setAttribute('open', '')
  dialog.style.position = 'static'
  dialog.style.margin = '0'
  return dialog
}
const modal = (size) => () =>
  closing((right) => createModal({ size, title: 'Edit permit type', description: 'Changes apply to new applications.', content: fields(), right }))
const drawer = () =>
  closing((right) => createDrawer({ title: 'Permit details', description: 'Harbor Tower', content: fields(), right }))
const remove = () =>
  createConfirmation({
    destructive: true,
    title: 'Delete this permit type?',
    description: 'Applications that use it keep their data. This cannot be undone.',
    confirmLabel: 'Delete'
  })
const submit = () => createConfirmation({ title: 'Submit this application?', description: 'You can still add documents later.' })

export default { title: 'Components/Modal' }

export const Open = {
  render: () =>
    h(
      'div',
      'catalog-row',
      {},
      opener('Modal 600', modal(600)),
      opener('Modal 800', modal(800)),
      opener('Confirmation', submit),
      opener('Destructive', remove),
      opener('Drawer', drawer),
      opener('Long content', () =>
        closing((right) => createModal({ title: 'Edit permit type', content: [...fields(), ...fields(), ...fields(), ...fields(), ...fields()], right }))
      )
    )
}
export const Modal600 = { render: () => preview(modal(600)()) }
export const Modal800 = { render: () => preview(modal(800)()) }
export const Confirmations = { render: () => stack(preview(submit()), preview(remove())) }
export const Drawer = { render: () => preview(drawer()) }
export const Parts = {
  render: () =>
    width(
      725,
      createSectionTitle(),
      createSectionTitle({ divider: false }),
      createModalFooter({
        left: [button('Back', { importance: 'outlined' }), button('Save draft')],
        right: [button('Cancel', { importance: 'outlined' }), button('Submit')]
      })
    )
}
