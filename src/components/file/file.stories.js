import { list, setState, width } from '../../../.storybook/catalog.js'
import { createAlert } from '../alert/alert.js'
import { activityStatuses, createActivity, createDocumentPreview, createDropzone, createFileRow, fileStatuses } from './file.js'

const helper = 'PDF, DWG, DXF, JPG or PNG, up to 200 MB per file'
const metas = {
  uploaded: 'Technical specification, 12 pages, 2.4 MB',
  uploading: '1.8 of 2.4 MB',
  error: 'The scan is blurry. Upload a sharper copy.'
}
const file = (status, options) =>
  createFileRow({
    status,
    name: 'WB-240_technical-specification.pdf',
    meta: metas[status],
    progress: 75,
    onMenu: () => {},
    onCancel: () => {},
    ...options
  })
const issues = () => [
  createAlert({ severity: 'error', title: 'Thickness does not match', description: 'Drawing v3 shows 6 mm.', action: 'Show in file', closable: false }),
  createAlert({ severity: 'warning', title: 'Low scan quality', description: 'Check the values on page 2.', closable: false })
]

export default { title: 'Components/File' }

export const Dropzone = {
  render: () =>
    list({
      default: width(640, createDropzone({ helper })),
      'file over the area': width(640, setState(createDropzone({ helper }), 'hovered')),
      'without button': width(640, createDropzone({ helper, button: null })),
      'without button, focused': width(640, setState(createDropzone({ helper, button: null }), 'focused'))
    })
}
export const FileRow = {
  render: () =>
    list({
      ...Object.fromEntries(fileStatuses.map((status) => [status, width(701, file(status))])),
      'with issues': width(701, file('uploaded', { issues: issues(), expanded: true })),
      'with button and share': width(701, file('uploaded', { button: { label: 'Download', leftIcon: 'arrow-down-tray' }, onShare: () => {} }))
    })
}
export const Document = {
  render: () =>
    list({
      highlight: width(
        520,
        createDocumentPreview({
          heading: 'Section A-A',
          highlight: 'Flange thickness t = 6 mm',
          note: 'AI: specification says 8 mm',
          pages: 3
        })
      ),
      'without highlight': width(520, createDocumentPreview({ heading: 'Section A-A', pages: 3 }))
    })
}
export const Activity = {
  render: () =>
    list(
      Object.fromEntries(
        activityStatuses.map((status) => [
          status,
          width(640, createActivity({ status, action: 'Read', file: 'Drawing v3.pdf', time: status === 'running' ? undefined : '2s' }))
        ])
      )
    )
}
export const Narrow = {
  render: () =>
    list({ dropzone: width(320, createDropzone({ helper })), file: width(320, file('error')), document: width(320, createDocumentPreview({ heading: 'Section A-A' })) })
}
