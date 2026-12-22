import { createAlert } from '../../src/components/alert/alert.js'
import { createAuthPage, createAuthVisual, createCodeInput, createDivider } from '../../src/components/auth/auth.js'
import { createButton } from '../../src/components/button/button.js'
import { createCheckbox } from '../../src/components/checkbox/checkbox.js'
import { createInfoLine } from '../../src/components/info-line/info-line.js'
import { createHelperText, createInput } from '../../src/components/input/input.js'
import { createMascot } from '../../src/components/mascot/mascot.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createStepper } from '../../src/components/stepper/stepper.js'
import { h } from '../../src/utils/dom.js'
import { go, refresh, route } from '../app/router.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { busy, grow, isEmail, passwordInput, row, selectInput, setError, stack, text, toast, valueOf } from '../app/ui.js'

const email = 'emily.carter@northbeam-steel.com'
const demoPassword = 'SteelBeam-2026'

const view = () => state.view.auth ?? 'default'
const show = (name) => {
  update({ view: { ...state.view, auth: name } })
  refresh()
}
const move = (target, name = 'default') => {
  update({ view: { ...state.view, auth: name } })
  go(target)
}

const screen = (...form) =>
  createAuthPage({
    form,
    footer: '© 2026 SpecSure, Terms of Service, Privacy Policy',
    tagline: 'Less paperwork. Fewer review cycles.',
    subline: 'Prepare, check and keep your construction materials compliant in one place.',
    visual: createAuthVisual({
      title: 'WB-240 Welded steel beam',
      description: 'EN 10025-2, checked by AI in 6 minutes',
      summary: '18 of 22 requirements supported',
      progress: 75,
      note: '2 things to fix before you submit',
      activity: [
        { status: 'done', action: 'Linked 9 requirements to evidence in', file: 'Technical specification', time: '18s' },
        { status: 'warning', action: 'Found a thickness conflict on', file: 'Drawing v3, section A-A', time: '12s' }
      ]
    })
  })

const inset = (options) => {
  const node = createAlert(options)
  node.classList.add('pt-alert--inset')
  return node
}

const wide = (options) => createButton({ size: 'base', ...options })
const link = (label, onclick, options = {}) => createButton({ label, importance: 'text', size: 'sm', onclick, ...options })
const actions = (...children) => {
  const node = stack(3, ...children)
  node.classList.add('pt-stretch')
  return node
}
const question = (label, button) => {
  const node = row(1, text('sm-normal', 'secondary', label), button)
  node.classList.add('pt-row--center')
  return node
}

const enter = () => {
  const { returnTo } = state
  update({ account: state.account, returnTo: '/home', view: { ...state.view, auth: 'default' } })
  go(returnTo)
}

const sso = (target) => {
  const provider = (name) =>
    wide({
      label: `Continue with ${name}`,
      leftIcon: `brand/${name.toLowerCase()}`,
      type: 'gray',
      importance: 'outlined',
      onclick: (event) => busy(event.currentTarget, target)
    })
  return actions(provider('Google'), provider('Apple'))
}

const signIn = () => {
  const mode = view()
  const wrong = mode.startsWith('wrong')
  const left = Number(mode.split('-')[1] ?? 3)
  const paused = mode === 'paused'
  const mail = createInput({ label: 'Work email', type: 'default', value: email, placeholder: 'name@company.com', error: wrong, autocomplete: 'off' })
  const password = passwordInput({ label: 'Password', value: demoPassword, error: wrong, autocomplete: 'off', disabled: paused })
  const submit = wide({
    label: 'Sign in',
    disabled: paused,
    onclick: () => {
      setError(mail, isEmail(valueOf(mail)) ? '' : 'Enter a valid work email.')
      setError(password, valueOf(password) ? '' : 'Enter your password.')
      if (!isEmail(valueOf(mail)) || !valueOf(password)) return
      const correct = valueOf(password) === demoPassword
      busy(submit, () => {
        if (correct) return enter()
        if (!wrong) return show('wrong-3')
        show(left > 1 ? `wrong-${left - 1}` : 'paused')
      })
    }
  })
  const node = screen(
    createPageHeading({ title: 'Welcome back', description: 'Sign in to continue with your materials.' }),
    sso(enter),
    createDivider({ label: 'or' }),
    wrong &&
      createAlert({
        severity: 'error',
        description: `The email or password is incorrect. ${left} ${left === 1 ? 'attempt' : 'attempts'} left before we pause sign-in for 15 minutes.`,
        closable: false
      }),
    paused &&
      createAlert({
        severity: 'error',
        title: 'Sign-in is paused for 15 minutes',
        description: 'The password was wrong too many times. Wait, or reset your password to sign in now.',
        closable: false
      }),
    stack(
      4,
      mail,
      password,
      row(0, grow(createCheckbox({ label: 'Keep me signed in' })), link('Forgot password?', () => move('/reset')))
    ),
    actions(submit, question('New to SpecSure?', link('Create an account', () => move('/sign-up'))))
  )
  password.addEventListener('keydown', (event) => event.key === 'Enter' && submit.click())
  return node
}

const requestLink = () => {
  const mail = createInput({ label: 'Work email', value: email, placeholder: 'name@company.com', autocomplete: 'off' })
  const submit = wide({
    label: 'Send reset link',
    onclick: () => {
      if (!isEmail(valueOf(mail))) return setError(mail, 'Enter a valid work email.')
      const address = valueOf(mail)
      busy(submit, () => {
        update({ view: { ...state.view, resetEmail: address } })
        move('/reset/sent')
      })
    }
  })
  return screen(
    createPageHeading({ title: 'Reset your password', description: "Enter your work email and we'll send you a link to set a new password." }),
    stack(4, mail),
    actions(submit, question('Remembered it?', link('Back to sign in', () => move('/sign-in'), { leftIcon: 'arrow-left' })))
  )
}

const linkSent = () =>
  screen(
    createMascot({ type: 'hint', size: 120 }),
    createPageHeading({
      title: 'Check your inbox',
      description: `If an account exists for ${state.view.resetEmail ?? email}, a reset link is on its way. It works for 30 minutes.`
    }),
    actions(
      wide({
        label: 'Back to sign in',
        leftIcon: 'arrow-left',
        type: 'gray',
        importance: 'outlined',
        onclick: () => move('/sign-in')
      }),
      question(
        'Nothing in your inbox? Check spam or',
        link('resend the link', () =>
          toast('We sent a new link', { action: 'Open the link', onAction: () => move('/reset/new') })
        )
      )
    )
  )

const newPassword = () => {
  const rules = [
    ['At least 10 characters', (value) => value.length >= 10],
    ['A number or a symbol', (value) => /[^a-z]/i.test(value)],
    ['Both passwords match', (value) => value.length > 0 && value === valueOf(second)]
  ]
  const first = passwordInput({ label: 'New password', value: 'NewBeam-2027', autocomplete: 'off' })
  const second = passwordInput({ label: 'Repeat new password', value: 'NewBeam-2027', autocomplete: 'off' })
  const list = stack(3)
  const check = () => {
    list.replaceChildren(
      ...rules.map(([title, test]) => {
        const done = test(valueOf(first))
        const line = createInfoLine({ title, icon: done ? 'check-circle' : 'x-circle' })
        line.classList.add('pt-rule')
        line.dataset.done = String(done)
        return line
      })
    )
    return rules.every(([, test]) => test(valueOf(first)))
  }
  first.addEventListener('input', check)
  second.addEventListener('input', check)
  check()
  const submit = wide({
    label: 'Update password',
    onclick: () => {
      if (!check()) return setError(first, 'The password doesn’t follow the rules below.')
      if (valueOf(first) !== valueOf(second)) return setError(second, 'The passwords don’t match.')
      busy(submit, () => move('/reset/done'))
    }
  })
  return screen(
    createPageHeading({ title: 'Set a new password', description: `For ${state.view.resetEmail ?? email}` }),
    stack(4, first, second),
    list,
    actions(submit)
  )
}

const passwordDone = () =>
  screen(
    createMascot({ type: 'success', size: 120 }),
    createPageHeading({
      title: 'Password updated',
      description: 'You can sign in with your new password. For safety, we signed you out on other devices.'
    }),
    actions(wide({ label: 'Sign in', onclick: () => move('/sign-in') }))
  )

const linkExpired = () =>
  screen(
    createMascot({ type: 'error', size: 120 }),
    createPageHeading({
      title: 'This link has expired',
      description: 'Reset links work for 30 minutes and only once. Request a new one in a few seconds.'
    }),
    actions(wide({ label: 'Send a new link', onclick: (event) => busy(event.currentTarget, () => move('/reset/sent')) }))
  )

const signUp = () => {
  const taken = view() === 'taken'
  const mail = createInput({ label: 'Work email', value: email, placeholder: 'name@company.com', error: taken, autocomplete: 'off' })
  const password = passwordInput({
    label: 'Password',
    value: demoPassword,
    helper: 'At least 10 characters, with a number or a symbol.',
    autocomplete: 'off'
  })
  const terms = createCheckbox({ label: 'I agree to the Terms of Service and Privacy Policy', checked: true })
  const submit = wide({
    label: 'Create account',
    onclick: () => {
      const value = valueOf(password)
      const agreed = terms.querySelector('input').checked
      const strong = value.length >= 10 && /[^a-z]/i.test(value)
      setError(mail, isEmail(valueOf(mail)) ? '' : 'Enter a valid work email.')
      setError(password, strong ? '' : 'Use at least 10 characters, with a number or a symbol.')
      if (!agreed) toast('Accept the terms to continue', { severity: 'error' })
      if (!isEmail(valueOf(mail)) || !strong || !agreed) return
      const address = valueOf(mail)
      busy(submit, () => {
        update({ view: { ...state.view, signUpEmail: address } })
        move('/sign-up/verify')
      })
    }
  })
  return screen(
    createPageHeading({ title: 'Create your account', description: 'Start with one material and a free full AI analysis.' }),
    sso(() => move('/onboarding/about')),
    createDivider({ label: 'or' }),
    taken &&
      inset({
        severity: 'error',
        title: 'This email already has an account',
        description: "Sign in instead, or reset your password if you don't remember it.",
        closable: false
      }),
    stack(4, mail, password, terms),
    actions(submit, question('Already have an account?', link('Sign in', () => move('/sign-in'))))
  )
}

const verify = () => {
  const wrong = view() === 'wrong-code'
  let code = '54059'
  const next = () => move('/onboarding/about')
  const submit = wide({
    label: 'Verify email',
    onclick: () => busy(submit, () => (code.length === 6 && code !== '000000' ? next() : show('wrong-code')))
  })
  return screen(
    createPageHeading({ title: 'Check your email', description: `We sent a 6-digit code to ${state.view.signUpEmail ?? email}.` }),
    stack(
      2,
      createCodeInput({
        value: code,
        error: wrong,
        onChange: (value) => {
          code = value
        }
      }),
      createHelperText(
        wrong
          ? { text: "That code didn't work. Check the latest email or send a new code.", type: 'error' }
          : { text: 'The code works for 10 minutes.' }
      )
    ),
    actions(
      submit,
      question(
        "Didn't get it?",
        link('Send a new code', () => {
          show('default')
          toast('We sent a new code')
        })
      ),
      question('Wrong email?', link('Change it', () => move('/sign-up')))
    )
  )
}

const steps = (current) => createStepper({ steps: ['About you', 'Company', 'Team'], current })
const forward = (options) => wide({ label: 'Continue', rightIcon: 'arrow-right', ...options })
const back = (target) => wide({ label: 'Back', leftIcon: 'arrow-left', type: 'gray', importance: 'outlined', onclick: () => move(target) })
const formActions = (...children) => {
  const node = row(3, ...children)
  node.classList.add('pt-row--end')
  return node
}
const pair = (...children) => {
  const node = row(3, ...children)
  node.classList.add('pt-fill', 'pt-row--top')
  return node
}

const aboutYou = () => {
  const first = createInput({ label: 'First name', value: state.user.first, placeholder: 'First name' })
  const last = createInput({ label: 'Last name', value: state.user.last, placeholder: 'Last name' })
  const job = createInput({ label: 'Job title (optional)', value: 'Head of QA', placeholder: 'Job title' })
  return screen(
    steps(0),
    createPageHeading({ title: 'Tell us about you', description: 'We use your role to show the right next steps on your home page.' }),
    stack(
      4,
      pair(first, last),
      selectInput({
        label: 'Your role',
        value: 'Quality & certification manager',
        options: ['Quality & certification manager', 'Production manager', 'Test lab engineer', 'Consultant', 'Other']
      }),
      job
    ),
    formActions(
      forward({
        onclick: () => {
          setError(first, valueOf(first) ? '' : 'Enter your first name.')
          setError(last, valueOf(last) ? '' : 'Enter your last name.')
          if (!valueOf(first) || !valueOf(last)) return
          update({ user: { ...state.user, first: valueOf(first), last: valueOf(last) } })
          move('/onboarding/company')
        }
      })
    )
  )
}

const products = ['Structural steel', 'Concrete & cement', 'Insulation', 'Timber products', 'Windows & doors', 'Other']

const company = () => {
  const failed = view() === 'required'
  const draft = failed ? { name: '', products: [], ...state.view.companyDraft } : { name: state.company.name, products: ['Structural steel'] }
  const name = createInput({
    label: 'Company name',
    value: draft.name,
    placeholder: 'Company name',
    error: failed && !draft.name,
    helper: failed && !draft.name ? 'Enter your company name.' : undefined,
    helperType: 'error'
  })
  const boxes = products.map((label) => createCheckbox({ label, checked: draft.products.includes(label) }))
  const options = row(3, stack(2, ...boxes.slice(0, 3)), stack(2, ...boxes.slice(3)))
  options.classList.add('pt-fill')
  const types = stack(
    2,
    text('sm-medium', 'primary', 'What do you make?'),
    options,
    failed && !draft.products.length && createHelperText({ text: 'Pick at least one so we can suggest standards.', type: 'error' })
  )
  return screen(
    steps(1),
    createPageHeading({ title: 'Set up your company', description: 'This appears on every evidence pack you send to reviewers.' }),
    failed && createAlert({ severity: 'error', description: 'Fill in the highlighted fields to continue.', closable: false }),
    stack(
      4,
      name,
      selectInput({ label: 'Country', value: 'United States', options: ['United States', 'Germany', 'Poland', 'Ukraine', 'United Kingdom'] }),
      types
    ),
    formActions(
      back('/onboarding/about'),
      forward({
        onclick: () => {
          const chosen = products.filter((label, index) => boxes[index].querySelector('input').checked)
          if (!valueOf(name) || !chosen.length) {
            update({ view: { ...state.view, companyDraft: { name: valueOf(name), products: chosen } } })
            return show('required')
          }
          update({ company: { ...state.company, name: valueOf(name) } })
          move('/onboarding/team')
        }
      })
    )
  )
}

const team = () => {
  const invites = []
  const list = stack(3)
  const add = (value = '', role = 'Viewer') => {
    const mail = createInput({ label: 'Email', value, placeholder: 'name@company.com' })
    const pick = selectInput({ label: 'Role', value: role, options: ['Editor', 'Viewer'] })
    pick.classList.add('pt-role')
    const line = row(3, grow(mail), pick)
    line.classList.add('pt-row--top')
    invites.push(mail)
    list.append(line)
  }
  add('mike@northbeam-steel.com', 'Editor')
  add('amanda@northbeam-steel.com', 'Viewer')
  const finish = () => {
    update({ account: 'new', homeClear: false, chat: { ...state.chat, open: false } })
    move('/home')
  }
  return screen(
    steps(2),
    createPageHeading({
      title: 'Invite your team',
      description: 'Teammates can upload files and fix issues with you. You can do this later in Settings.'
    }),
    stack(3, list, row(0, link('Add another', () => add(), { leftIcon: 'plus' }))),
    row(
      3,
      grow(h('div', '', {}, wide({ label: 'Skip for now', type: 'gray', importance: 'text', onclick: finish }))),
      back('/onboarding/company'),
      wide({
        label: 'Invite & Get Started',
        leftIcon: 'envelope',
        onclick: (event) => {
          const filled = invites.filter((input) => valueOf(input))
          const wrong = filled.filter((input) => !isEmail(valueOf(input)))
          wrong.forEach((input) => setError(input, 'Enter a valid email.'))
          if (wrong.length) return
          busy(event.currentTarget, () => {
            finish()
            if (filled.length) toast(filled.length === 1 ? 'Invitation sent' : `${filled.length} invitations sent`)
          })
        }
      })
    )
  )
}

route('/sign-in', signIn)
route('/reset', requestLink)
route('/reset/sent', linkSent)
route('/reset/new', () => (view() === 'expired' ? linkExpired() : newPassword()))
route('/reset/done', passwordDone)
route('/sign-up', signUp)
route('/sign-up/verify', verify)
route('/onboarding/about', aboutYou)
route('/onboarding/company', company)
route('/onboarding/team', team)

const mode = (label, name) => ({ label, active: () => view() === name, apply: () => update({ view: { ...state.view, auth: name } }) })

states('/sign-in', () => [
  mode('Default', 'default'),
  mode('Wrong password', 'wrong-3'),
  mode('Last attempt', 'wrong-1'),
  mode('Sign-in paused', 'paused')
])
states('/reset/new', () => [mode('Link works', 'default'), mode('Link expired', 'expired')])
states('/sign-up', () => [mode('Default', 'default'), mode('Email already registered', 'taken')])
states('/sign-up/verify', () => [mode('Default', 'default'), mode('Wrong code', 'wrong-code')])
states('/onboarding/company', () => [
  mode('Default', 'default'),
  {
    label: 'Required fields empty',
    active: () => view() === 'required',
    apply: () => update({ view: { ...state.view, auth: 'required', companyDraft: { name: '', products: [] } } })
  }
])
