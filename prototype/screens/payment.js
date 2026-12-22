import { createDivider } from '../../src/components/auth/auth.js'
import { createButton } from '../../src/components/button/button.js'
import { createInput } from '../../src/components/input/input.js'
import { h } from '../../src/utils/dom.js'
import { selectInput, setError, stack, valueOf } from '../app/ui.js'

const digits = (value) => value.replace(/\D/g, '')

const masked = (input, format) => {
  const control = input.querySelector('input')
  control.inputMode = 'numeric'
  control.addEventListener('input', () => {
    control.value = format(digits(control.value))
  })
  return input
}

const pair = (...inputs) => h('div', 'pt-row pt-gap-3 pt-row--top pt-fill', {}, ...inputs)

export const cardForm = ({ number = '', expiry = '', cvc = '', name = 'Emily Carter', address = true, size, onNumber } = {}) => {
  const fields = {
    number: masked(createInput({ label: 'Card number', value: number, placeholder: '1234 1234 1234 1234', rightIcon: 'credit-card', size }), (value) =>
      value.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
    ),
    expiry: masked(createInput({ label: 'Expiry', value: expiry, placeholder: 'MM / YY', size }), (value) =>
      value.length > 2 ? `${value.slice(0, 2)} / ${value.slice(2, 4)}` : value
    ),
    cvc: masked(createInput({ label: 'CVC', value: cvc, placeholder: 'CVC', size, type: 'default' }), (value) => value.slice(0, 4)),
    name: createInput({ label: 'Name on card', value: name, placeholder: 'Full name', size }),
    country: selectInput({ label: 'Country', value: 'United States', options: ['United States', 'Canada', 'Germany', 'Poland', 'United Kingdom'], size }),
    zip: createInput({ label: 'ZIP code', value: '15222', placeholder: 'ZIP code', size })
  }
  const secret = fields.cvc.querySelector('input')
  secret.type = 'password'
  secret.autocomplete = 'off'
  if (onNumber) fields.number.querySelector('input').addEventListener('input', () => onNumber(digits(valueOf(fields.number))))
  const nodes = [fields.number, pair(fields.expiry, fields.cvc), fields.name, address && pair(fields.country, fields.zip)].filter(Boolean)
  return {
    nodes,
    node: stack(4, ...nodes),
    number: () => digits(valueOf(fields.number)),
    check: () => {
      const wrong = [
        [fields.number, digits(valueOf(fields.number)).length < 16, 'Enter the full card number.'],
        [fields.expiry, digits(valueOf(fields.expiry)).length < 4, 'Enter the expiry date.'],
        [fields.cvc, valueOf(fields.cvc).length < 3, 'Enter the CVC.'],
        [fields.name, !valueOf(fields.name), 'Enter the name on the card.'],
        [fields.zip, address && !valueOf(fields.zip), 'Enter the ZIP code.']
      ].filter(([, bad]) => bad)
      wrong.forEach(([input, , message]) => setError(input, message))
      return !wrong.length
    }
  }
}

export const wallets = (onPay) => [
  createDivider({ label: 'or' }),
  pair(
    ...[
      ['Pay with Google', 'brand/google'],
      ['Pay with Apple', 'brand/apple']
    ].map(([label, leftIcon]) => createButton({ label, leftIcon, type: 'gray', importance: 'outlined', onclick: () => onPay(label.replace('Pay with ', '')) }))
  )
]
