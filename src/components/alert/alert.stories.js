import { list, stack, width } from '../../../.storybook/catalog.js'
import { h } from '../../utils/dom.js'
import { createButton } from '../button/button.js'
import { alertSeverities, createAlert, createAlertIcon, showToast } from './alert.js'

const texts = {
  error: ['Upload failed', 'The drawing is larger than 50 MB. Compress it and try again.', 'Retry'],
  warning: ['Deadline is close', 'The review closes in two days.', 'Open'],
  info: ['Drawings are being checked', 'You can leave this page.', undefined],
  success: ['Application submitted', 'We will email you when the review starts.', undefined]
}

export default {
  title: 'Components/Alert',
  argTypes: { severity: { control: 'inline-radio', options: alertSeverities } },
  args: { severity: 'error', title: 'Title', description: 'Description', action: 'Button', closable: true },
  render: (args) => width(480, createAlert(args))
}

export const Playground = {}
export const Severities = {
  render: () =>
    width(
      480,
      ...alertSeverities.map((severity) => {
        const [title, description, action] = texts[severity]
        return createAlert({ severity, title, description, action })
      })
    )
}
export const Parts = {
  render: () =>
    width(
      480,
      createAlert({ severity: 'success', title: 'Permit issued', closable: false }),
      createAlert({ severity: 'info', description: 'Only the owner can edit this section.', closable: false })
    )
}
export const AlertIcon = {
  render: () => list(Object.fromEntries(alertSeverities.map((severity) => [severity, createAlertIcon({ severity })])))
}
export const Toast = {
  render: () =>
    stack(
      h(
        'div',
        'catalog-row',
        {},
        ...alertSeverities.map((severity) => {
          const button = createButton({ label: `Show ${severity}`, type: 'gray', importance: 'outlined', size: 'sm' })
          button.addEventListener('click', () => {
            const [title, description] = texts[severity]
            showToast({ severity, title, description })
          })
          return button
        })
      )
    )
}
export const LongText = {
  render: () =>
    width(
      300,
      createAlert({
        severity: 'warning',
        title: 'Three required documents are missing from this application',
        description: 'Add the site plan, the sealed structural drawings and the contractor licence before you submit.',
        action: 'Upload'
      })
    )
}
