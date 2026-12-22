import icons from '../icons/data.js'
import { h, icon } from '../utils/dom.js'

export default { title: 'Foundations/Icons', args: { search: '' } }

export const AllIcons = {
  render: ({ search }) =>
    h(
      'div',
      'catalog-grid',
      {},
      ...Object.keys(icons)
        .filter((name) => name.includes(search.trim().toLowerCase()))
        .map((name) => h('div', 'catalog-icon', {}, icon(name), h('code', '', {}, name)))
    )
}
