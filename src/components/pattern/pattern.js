import { h } from '../../utils/dom.js'

export const patternColors = ['blue', 'yellow', 'green', 'red', 'gray']

const squares = [
  '##############################################',
  '##############.##############..############.##',
  '###.#.###..######.#.#####..#########.#########',
  '#.#.#..####.#########.###.##.##..##...#.#.##.#',
  '.#..##..###..#.#####.####.#.#..#.###.#########',
  '#.#..######..#.###.##...#..####...####....#.#.',
  '..##..##.....####......#.######....#.#.##..#..',
  '.##..#.###....##......##.#..#..#..######....#.',
  '###.#.#..........#.#....#..#..#.#..#..#...#...',
  '#....#............#.....#..#..#..........###..',
  '.##...##...#..#.#........##..................#',
  '..................#...................#.....#.',
  '.............................#................',
  '...........#.................#................'
]

const activity = [2, 4, 3, 5, 3, 6, 4, 5]
const miniActivity = [2, 4, 3, 5, 2, 4, 5, 3, 4]

export const createSquarePattern = () => {
  const marks = squares.flatMap((row, y) =>
    [...row].map((mark, x) => (mark === '#' ? `<rect x="${x * 16}" y="${y * 16}" width="10" height="10" rx="2"/>` : ''))
  )
  const template = document.createElement('template')
  template.innerHTML = `<svg class="ss-square-pattern" viewBox="0 0 736 224" aria-hidden="true">${marks.join('')}</svg>`
  return template.content.firstElementChild
}

export const createDotPattern = ({ color = 'blue', mini = false, values = mini ? miniActivity : activity, earlier = 3 } = {}) =>
  h(
    'span',
    `ss-dot-pattern ss-dot-pattern--${color}${mini ? ' ss-dot-pattern--mini' : ''}`,
    { 'aria-hidden': 'true' },
    ...values.map((value, index) =>
      h(
        'span',
        `ss-dot-pattern__column${index < earlier ? ' ss-dot-pattern__column--earlier' : ''}`,
        {},
        ...Array.from({ length: value }, () => h('span', 'ss-dot-pattern__dot'))
      )
    )
  )
