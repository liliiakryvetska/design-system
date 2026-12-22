export const setRoving = (items, active) =>
  items.forEach((item) => {
    item.tabIndex = item === active ? 0 : -1
  })

export const arrowTarget = (event, items) => {
  const enabled = items.filter((item) => !item.disabled)
  const index = enabled.indexOf(event.target.closest('button'))
  if (index < 0) return undefined
  return {
    ArrowRight: enabled[(index + 1) % enabled.length],
    ArrowLeft: enabled[(index - 1 + enabled.length) % enabled.length],
    Home: enabled[0],
    End: enabled.at(-1)
  }[event.key]
}
