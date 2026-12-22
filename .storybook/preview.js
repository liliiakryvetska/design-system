import '../src/styles/index.css'
import './catalog.css'

export default {
  parameters: {
    options: { storySort: { order: ['Foundations', 'Components'] } },
    backgrounds: { disable: true }
  },
  globalTypes: {
    theme: {
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (story, { globals }) => {
      document.documentElement.dataset.theme = globals.theme
      return story()
    }
  ]
}
