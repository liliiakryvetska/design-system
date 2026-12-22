import { list, setState, width } from '../../../.storybook/catalog.js'
import { createMaterialCard, createMaterialRow, createObjectRow } from './material.js'

const name = 'WB-240 Welded steel beam'
const longName = 'WB-240 Welded steel beam for exterior load-bearing structures in seismic areas'
const row = (options) =>
  createMaterialRow({
    name,
    meta: 'Test report, p. 2: 41 J at −30 °C',
    badge: { label: 'Not checked yet' },
    button: { label: 'Run check', leftIcon: 'document-check' },
    href: '#',
    ...options
  })

export default { title: 'Components/Material' }

export const ObjectRow = {
  render: () =>
    list({
      material: width(340, createObjectRow({ name: 'SP-08 Steel sheet pile', meta: 'Until Oct 2029', badge: { label: 'Valid', theme: 'green' } })),
      standard: width(340, createObjectRow({ name: 'EN 10025-2', meta: '22 requirements', icon: 'book-open' })),
      'certificate with action': width(
        340,
        createObjectRow({
          name: 'Certificate CE-1042',
          meta: 'Until Oct 2029',
          icon: 'check-badge',
          badge: { label: 'Valid', theme: 'green' },
          action: { icon: 'arrow-down-tray', label: 'Download' }
        })
      )
    })
}
export const MaterialRow = {
  render: () =>
    list({
      default: width(560, row()),
      hovered: width(560, setState(row(), 'hovered')),
      'without button': width(560, row({ button: undefined }))
    })
}
export const MaterialCard = {
  render: () => width(340, createMaterialCard({ name, meta: '3 requirements', badge: { label: 'In progress', theme: 'yellow' }, href: '#' }))
}
export const LongText = {
  render: () =>
    list({
      row: width(320, row({ name: longName })),
      card: width(320, createMaterialCard({ name: longName, meta: '3 requirements', badge: { label: 'In progress', theme: 'yellow' } })),
      object: width(320, createObjectRow({ name: longName, meta: 'Until Oct 2029', badge: { label: 'Valid', theme: 'green' } }))
    })
}
