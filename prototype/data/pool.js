const pool = [
  { name: 'Declaration-of-performance.pdf', meta: 'Declaration of performance, 2 pages', size: 1.1, type: 'Declaration of performance' },
  { name: 'Lab_test-report_2026-11.pdf', meta: 'Test report, 8 pages', size: 6.7, type: 'Test report' },
  { name: 'Mill-certificate_v2.pdf', meta: 'Mill certificate, 2 pages', size: 0.9, type: 'Mill certificate' },
  { name: 'Welding-procedure_WPS-14.pdf', meta: 'Welding procedure, 5 pages', size: 2.2, type: 'Other' },
  { name: 'Ultrasonic-test_flange.pdf', meta: 'Test report, 4 pages', size: 3.6, type: 'Test report' },
  { name: 'Drawing_detail-B.dwg', meta: 'Drawing, 1 sheet', size: 4.3, type: 'Drawings' },
  { name: 'Marking_photo.jpg', meta: 'Photo, 1 page', size: 1.8, type: 'Other' }
]

export const randomFile = (used = [], wanted) => {
  const free = pool.filter(({ name, type }) => !used.includes(name) && (!wanted || type === wanted))
  const list = free.length ? free : pool
  const file = list[Math.floor(Math.random() * list.length)]
  if (!used.includes(file.name)) return { ...file }
  const dot = file.name.lastIndexOf('.')
  let number = 2
  while (used.includes(`${file.name.slice(0, dot)}_${number}${file.name.slice(dot)}`)) number++
  return { ...file, name: `${file.name.slice(0, dot)}_${number}${file.name.slice(dot)}` }
}
