import { h } from '../../utils/dom.js'

export default { title: 'Components/Scroll' }

export const Default = {
  render: () =>
    h(
      'div',
      'ss-scroll',
      { tabindex: 0, role: 'region', 'aria-label': 'Scrollable list', style: 'width: 320px; height: 240px' },
      ...Array.from({ length: 24 }, (_, index) => h('p', 'ss-text-sm-normal', {}, `Permit application ${index + 1}`))
    )
}
