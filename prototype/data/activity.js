const log = (material) => {
  const { code } = material
  const standard = material.standard
  return [
    ['Emily Carter', `Uploaded ${code}_drawing_v4.pdf`, 'Nov 21, 2026, 10:42 AM', 'Uploads'],
    ['SpecSure AI', 'Linked 18 requirements to evidence', 'Nov 21, 2026, 10:40 AM', 'AI analysis'],
    ['SpecSure AI', 'Found a thickness conflict between the specification and drawing v3', 'Nov 21, 2026, 10:39 AM', 'AI analysis'],
    ['Jake Miller', `Uploaded ${code}_drawing_v3.pdf`, 'Nov 21, 2026, 10:12 AM', 'Uploads'],
    ['External lab', 'Uploaded Lab_test-report_2026-10.pdf through an upload link', 'Nov 20, 2026, 4:05 PM', 'Uploads'],
    ['Emily Carter', 'Marked "Check 2 values in the mill certificate" as done', 'Nov 20, 2026, 3:51 PM', 'Updates'],
    ['Emily Carter', `Confirmed the standard ${standard === 'EN 10025-2' ? 'EN 10025-2:2019' : standard}`, 'Nov 20, 2026, 2:14 PM', 'Updates'],
    ['Emily Carter', 'Created the material', 'Nov 20, 2026, 2:10 PM', 'Updates'],
    ['Rachel Moore', 'Commented on "Fix the thickness mismatch"', 'Nov 20, 2026, 1:48 PM', 'Comments']
  ]
}

const earlier = [
  ['Jake Miller', 'Uploaded Mill-certificate_scan.jpg', 'Uploads'],
  ['SpecSure AI', 'Sorted 4 files by type', 'AI analysis'],
  ['Emily Carter', 'Changed the short description', 'Updates'],
  ['Rachel Moore', 'Commented on "Which lab made the impact test?"', 'Comments'],
  ['Tom Greaver', 'Opened the technical specification', 'Updates']
]

const months = { Nov: '11', Oct: '10', Sep: '09' }
const iso = (time) => {
  const [, month, day] = time.match(/^(\w+) (\d+)/)
  return `2026-${months[month]}-${day.padStart(2, '0')}`
}

export const activityOf = (material) =>
  [
    ...log(material),
    ...Array.from({ length: 25 }, (_, index) => {
      const [user, action, kind] = earlier[index % earlier.length]
      const day = 19 - Math.floor(index / 2)
      return [user, action, `Nov ${day}, 2026, ${index % 2 ? '10:24 AM' : '3:16 PM'}`, kind]
    })
  ].map(([user, action, time, kind]) => ({ user, action, time, kind, date: iso(time) }))
