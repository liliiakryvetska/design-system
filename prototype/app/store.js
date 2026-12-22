import { initialState } from '../data/state.js'

const key = 'specsure-prototype'

const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(key))
  } catch {
    return null
  }
}

export const state = { ...initialState(), ...read() }

export const save = () => sessionStorage.setItem(key, JSON.stringify(state))

export const update = (changes) => {
  Object.assign(state, changes)
  save()
}

export const reset = () => {
  const { theme } = state
  Object.keys(state).forEach((name) => delete state[name])
  update({ ...initialState(), theme })
}
