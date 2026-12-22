const themes = {
  Added: 'blue',
  Analyzed: 'green',
  'Analyzing…': 'yellow',
  Approved: 'green',
  Archived: 'gray',
  "Can't read": 'red',
  Certified: 'green',
  Changed: 'yellow',
  'Changes requested': 'red',
  Conflict: 'red',
  Current: 'green',
  Failed: 'red',
  'In certification': 'blue',
  'In progress': 'yellow',
  'In review': 'blue',
  Insufficient: 'yellow',
  'Needs attention': 'red',
  'New version': 'yellow',
  Paid: 'green',
  Passed: 'green',
  Reading: 'yellow',
  'Ready to submit': 'yellow',
  Recommended: 'blue',
  'Review needed': 'yellow',
  Reviewed: 'green',
  'Under revision': 'blue',
  Uploaded: 'green',
  Valid: 'green'
}

const icons = {
  Analyzed: 'check',
  "Can't read": 'exclamation-triangle',
  'In queue': 'clock',
  Uploaded: 'check',
  Uploading: 'loading'
}

export const badge = (label, options = {}) => ({
  label,
  theme: themes[label] ?? (label.startsWith('Expires') ? 'red' : 'gray'),
  icon: icons[label],
  ...options
})

export const tag = (label, icon) => ({ label, icon, style: 'outlined' })
