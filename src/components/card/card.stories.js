import { list, width } from '../../../.storybook/catalog.js'
import { createInfoLine } from '../info-line/info-line.js'
import { patternColors } from '../pattern/pattern.js'
import { createCard, createCommunication, createKpiCard, createStatCard } from './card.js'

const lines = () => [
  createInfoLine({ title: 'Standard', value: 'EN 10025-2' }),
  createInfoLine({ title: 'Manufacturer', value: 'Northbeam Steel' })
]
const description = 'One line that explains what this card is for.'

export default { title: 'Components/Card' }

export const Card = {
  render: () =>
    list({
      default: width(560, createCard({ title: 'Card title', description, content: lines() })),
      'with action': width(560, createCard({ title: 'Card title', description, action: 'View all', content: lines() })),
      'without header': width(560, createCard({ content: lines() }))
    })
}
export const Kpi = {
  render: () =>
    list(
      Object.fromEntries(
        patternColors.map((color, index) => [color, width(240, createKpiCard({ color, value: index + 4, href: '#' }))])
      )
    )
}
export const Stat = {
  render: () =>
    list({
      title: width(200, createStatCard({ title: 'Supported', value: 18 })),
      badge: width(200, createStatCard({ value: 2, badge: { label: 'Conflict', theme: 'red' } }))
    })
}
export const Communication = {
  render: () =>
    list({
      'with title': width(
        380,
        createCommunication({
          title: 'Good to know',
          description: 'AI summarized what changed. Check the clauses in the source file before you act.'
        })
      ),
      'without title': width(380, createCommunication({ description: 'AI summarized what changed.' }))
    })
}
export const LongText = {
  render: () =>
    list({
      card: width(
        320,
        createCard({
          title: 'Welded steel beam for exterior load-bearing structures in seismic areas',
          description,
          action: 'View all',
          content: lines()
        })
      ),
      kpi: width(200, createKpiCard({ title: 'Waiting for the certification body', value: 12480, href: '#' }))
    })
}
