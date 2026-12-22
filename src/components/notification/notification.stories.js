import { list, setState, width } from '../../../.storybook/catalog.js'
import { createCard } from '../card/card.js'
import { createNotification, notificationSeverities } from './notification.js'

const notification = (severity, options) =>
  createNotification({
    severity,
    title: 'EN 10025-2 has been updated',
    description: '3 requirements affecting your certified material may require review.',
    badges: [{ label: 'IPE-200 Rolled beam', icon: 'cube' }, { label: 'Standard update' }],
    time: '2 hours ago',
    button: { label: 'Review impact', leftIcon: 'document-chart-bar' },
    menu: {},
    ...options
  })

export default { title: 'Components/Notification' }

export const Severities = {
  render: () =>
    list(
      Object.fromEntries(
        notificationSeverities.flatMap((severity) => [
          [severity, width(860, notification(severity))],
          [`${severity}, hovered`, width(860, setState(notification(severity), 'hovered'))]
        ])
      )
    )
}
export const List = {
  render: () =>
    width(860, createCard({ title: 'Latest alerts', flush: true, content: notificationSeverities.map((severity) => notification(severity)) }))
}
export const Narrow = { render: () => width(320, notification('critical')) }
