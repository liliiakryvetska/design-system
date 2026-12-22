import { list, stack, width } from '../../../.storybook/catalog.js'
import { createButton } from '../button/button.js'
import { createHelperText, createInput } from '../input/input.js'
import { createPageHeading } from '../page/page.js'
import { createAuthPage, createAuthVisual, createCodeInput, createConnectedAccount, createDivider } from './auth.js'

const footer = '© 2026 SpecSure, Terms of Service, Privacy Policy'
const visual = () =>
  createAuthVisual({
    title: 'WB-240 Welded steel beam',
    description: 'EN 10025-2, checked by AI in 6 minutes',
    summary: '18 of 22 requirements supported',
    progress: 75,
    note: '2 things to fix before you submit',
    activity: [
      { action: 'Linked 9 requirements to evidence in', file: 'Technical specification', time: '18s' },
      { status: 'warning', action: 'Found a thickness conflict on', file: 'Drawing v3, section A-A', time: '12s' }
    ]
  })
const page = (form, options) =>
  createAuthPage({
    form,
    footer,
    tagline: 'Less paperwork. Fewer review cycles.',
    subline: 'Prepare, check and keep your construction materials compliant in one place.',
    visual: visual(),
    ...options
  })

export default { title: 'Components/Auth' }

export const SignIn = {
  parameters: { layout: 'fullscreen' },
  render: () =>
    page([
      createPageHeading({ title: 'Sign in', description: 'Welcome back to SpecSure.' }),
      createButton({ label: 'Continue with Google', type: 'gray', importance: 'outlined', size: 'l', leftIcon: 'brand/google' }),
      createDivider({ label: 'or' }),
      createInput({ label: 'Work email', placeholder: 'name@company.com', type: 'default' }),
      createButton({ label: 'Continue', size: 'l' })
    ])
}
export const VerifyEmail = {
  parameters: { layout: 'fullscreen' },
  render: () =>
    page(
      [
        createPageHeading({ title: 'Check your email', description: 'Enter the six-digit code we sent you.' }),
        createCodeInput(),
        createButton({ label: 'Verify', size: 'l' })
      ],
      { visual: undefined }
    )
}
export const CodeInput = {
  render: () =>
    list({
      empty: createCodeInput(),
      typed: createCodeInput({ value: '54059' }),
      error: stack(
        createCodeInput({ value: '540591', error: true }),
        createHelperText({ type: 'error', text: "That code didn't work. Check the email or request a new one." })
      )
    })
}
export const Divider = {
  render: () => list({ label: width(400, createDivider({ label: 'or' })), line: width(400, createDivider()) })
}
export const ConnectedAccount = {
  render: () =>
    list({
      connected: width(714, createConnectedAccount({ title: 'Google account', meta: 'emily.carter@northbeam.example', connected: true })),
      'not connected': width(714, createConnectedAccount({ title: 'Google account', meta: 'Not connected' })),
      apple: width(714, createConnectedAccount({ logo: 'brand/apple', title: 'Apple account', meta: 'Not connected' }))
    })
}
