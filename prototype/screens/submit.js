import { createAlert } from '../../src/components/alert/alert.js'
import { createButton, setButtonLoading } from '../../src/components/button/button.js'
import { createCard } from '../../src/components/card/card.js'
import { createCheckbox } from '../../src/components/checkbox/checkbox.js'
import { createFileRow } from '../../src/components/file/file.js'
import { createPageHeading } from '../../src/components/page/page.js'
import { createRadio } from '../../src/components/radio/radio.js'
import { createStepper } from '../../src/components/stepper/stepper.js'
import { find, log, patch, standardOf } from '../app/materials.js'
import { go, path, refresh, route } from '../app/router.js'
import { columns, page } from '../app/shell.js'
import { states } from '../app/states.js'
import { state, update } from '../app/store.js'
import { confirm, stack, toast } from '../app/ui.js'
import { actions, backButton, lines, paragraph } from './parts.js'
import { cardForm, wallets } from './payment.js'
import { notFound } from './system.js'

const bodies = [
  ['CertiBuild Europe', 2400, 6, ', certified 3 of your materials'],
  ['NordCert Steel', 2150, 8, ''],
  ['Bureau Atlas', 2700, 4, '']
]
const platformFee = 150
const money = (value) => `€${value.toLocaleString('en-US')}`

const submission = (id) => {
  if (state.submit?.id !== id) state.submit = { id, step: 0, body: bodies[0][0], method: 'saved', agreed: true, failed: false }
  return state.submit
}
const change = (values) => {
  update({ submit: { ...state.submit, ...values } })
  refresh()
}

const chooseBody = (material, values) =>
  columns(
    createCard({
      title: 'Choose a certification body',
      description: `Only bodies accredited for ${material.standard} are shown.`,
      content: [
        ...bodies.map(([label, fee, weeks, note]) =>
          createRadio({
            label,
            help: `Fee ${money(fee)}, decision in about ${weeks} weeks${note}`,
            name: 'body',
            checked: values.body === label,
            onchange: () => update({ submit: { ...state.submit, body: label } })
          })
        ),
        actions(
          backButton('Cancel', () => go(`/materials/${material.id}`), { size: 'base' }),
          createButton({ label: 'Continue', rightIcon: 'arrow-right', onclick: () => change({ step: 1 }) })
        )
      ]
    }),
    createCard({
      title: 'What the fee includes',
      content: [
        lines([
          ['Initial review', 'Included'],
          ['1 revision', 'Included'],
          ['Extra review cycle', '€600, paid to the body'],
          ['SpecSure platform fee', '€150 per case']
        ]),
        paragraph('The certification body sets its fee. SpecSure charges the same platform fee whatever the decision.')
      ]
    })
  )

const reviewPackage = (material, values) =>
  columns(
    createCard({
      title: `Package for ${values.body}`,
      description: 'This is exactly what the reviewer will see.',
      content: [
        stack(3, ...material.files.map(({ name, meta }) => createFileRow({ name, meta, badge: null }))),
        actions(
          backButton('Back', () => change({ step: 0 }), { size: 'base' }),
          createButton({ label: 'Continue', rightIcon: 'arrow-right', onclick: () => change({ step: 2 }) })
        )
      ]
    }),
    []
  )

const payment = (material, values) => {
  const [, fee] = bodies.find(([label]) => label === values.body)
  const total = fee + platformFee
  const form = values.method === 'new' ? cardForm({ address: false }) : null
  const pay = createButton({ label: `Submit & pay ${money(total)}`, leftIcon: 'paper-airplane', disabled: !values.agreed })

  const charge = () => {
    setButtonLoading(pay, true)
    const from = path()
    setTimeout(() => {
      if (path() !== from) return
      if (state.payment.failNext || form?.number() === '4000000000000002') {
        update({ payment: { ...state.payment, failNext: false } })
        return change({ failed: true })
      }
      patch(material.id, {
        stage: 'review',
        body: values.body,
        submitted: 'Nov 21, 2026',
        updated: 'Just now',
        cycle: 1,
        done: [],
        uploads: {},
        note: undefined
      })
      log(material.id, `Submitted the material to ${values.body}`)
      update({ submit: null })
      go(`/materials/${material.id}`)
      toast('Material submitted', { description: 'The certification body has your package. We let you know when they reply.' })
    }, 1400)
  }

  const ask = () =>
    confirm({
      title: `Submit ${material.code} to ${values.body}?`,
      description: `We charge ${money(total)} now. While the material is in review you can't change its files.`,
      confirmLabel: 'Submit & pay',
      onConfirm: charge
    })

  pay.addEventListener('click', () => {
    if (form && !form.check()) return
    ask()
  })

  const method = (value) => () => change({ method: value })
  return columns(
    [
      values.failed &&
        createAlert({
          severity: 'error',
          title: 'Your card was declined',
          description: 'Nothing was charged and the material isn’t submitted yet. Try another card or contact your bank.',
          closable: false
        }),
      createCard({
        title: 'Payment method',
        content: [
          createRadio({
            label: state.payment.card,
            help: `Expires ${state.payment.expires}, Emily Carter`,
            name: 'method',
            checked: values.method === 'saved',
            onchange: method('saved')
          }),
          createRadio({
            label: 'Add a new card',
            help: 'Visa, Mastercard or American Express',
            name: 'method',
            checked: values.method === 'new',
            onchange: method('new')
          }),
          ...(form ? form.nodes : []),
          ...wallets(() => values.agreed && ask()),
          createCheckbox({
            label: 'The files describe the product we make and sell',
            checked: values.agreed,
            onchange: (event) => {
              const agreed = event.target.checked
              values.agreed = agreed
              update({ submit: { ...state.submit, agreed } })
              pay.disabled = !agreed
              wallet().forEach((button) => (button.disabled = !agreed))
            }
          }),
          actions(backButton('Back', () => change({ step: 1, failed: false }), { size: 'base' }), pay)
        ]
      })
    ].filter(Boolean),
    createCard({
      title: 'Fee',
      content: [
        lines([
          ['Certification fee', money(fee)],
          ['SpecSure platform fee', money(platformFee)],
          ['Total', money(total)],
          ['Pay with', values.method === 'new' ? 'New card' : state.payment.card, { icon: 'credit-card' }]
        ]),
        paragraph('Includes the initial review and 1 revision. An extra review cycle costs €600.')
      ]
    })
  )
}

const wallet = () => [...document.querySelectorAll('main .ss-button')].filter((button) => button.textContent.startsWith('Pay with'))

route('/materials/:id/submit', ({ id }) => {
  const material = find(id)
  if (!material) return notFound()
  const values = submission(id)
  const passed = material.stage === 'issues' ? material.total - material.gaps.length : material.total
  return page({
    breadcrumbs: [['Materials', '/materials'], [material.name, `/materials/${id}`], ['Submit material']],
    askAi: 'Which certification body reviews faster?',
    content: [
      createPageHeading({
        title: 'Submit material',
        description: `${material.name}, ${standardOf(material)}, ${passed} of ${material.total} requirements supported`
      }),
      createStepper({
        steps: ['Select certification body', 'Review package', 'Payment'],
        current: values.step,
        container: true,
        onSelect: (step) => change({ step })
      }),
      [chooseBody, reviewPackage, payment][values.step](material, values)
    ]
  })
})

states('/materials/([^/]+)/submit', ([, id]) => {
  const at = (label, values, match) => ({
    label,
    active: () => match(state.submit ?? {}),
    apply: () => {
      const { failNext = false, ...rest } = values
      state.submit = null
      submission(id)
      update({ submit: { ...state.submit, ...rest }, payment: { ...state.payment, failNext } })
    }
  })
  return [
    at('1. Certification body', { step: 0 }, ({ step }) => step === 0),
    at('2. Review package', { step: 1 }, ({ step }) => step === 1),
    at('3. Payment', { step: 2 }, ({ step, method, failed }) => step === 2 && method === 'saved' && !failed && !state.payment.failNext),
    at('3. Payment, new card', { step: 2, method: 'new' }, ({ step, method, failed }) => step === 2 && method === 'new' && !failed),
    at('3. Payment will fail', { step: 2, failNext: true }, ({ step, failed }) => step === 2 && !failed && Boolean(state.payment.failNext)),
    at('3. Payment failed', { step: 2, failed: true }, ({ step, failed }) => step === 2 && failed)
  ]
})
