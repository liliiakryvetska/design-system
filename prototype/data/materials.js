const spec = 'Technical specification'
const mill = 'Mill certificate'
const impact = 'Impact test report'

const allRequirements = [
  ['5.1', 'Steel grade designation', spec],
  ['6.2', 'Chemical composition', mill],
  ['7.1', 'Yield strength', mill],
  ['7.2', 'Tensile strength', mill],
  ['9.1', 'Marking', 'Drawing v4'],
  ['10.1', 'Inspection document type', mill],
  ['7.7', 'Dimensions and tolerances', 'Drawing v4'],
  ['8.2', 'Test lab accreditation', `${impact} v2`],
  ['7.3', 'Impact energy KV at −20 °C', `${impact} v2`],
  ['7.4', 'Weldability, carbon equivalent', `${mill} v2`],
  ['5.2', 'Delivery condition', spec],
  ['6.1', 'Steelmaking process', mill],
  ['6.3', 'Deoxidation method', mill],
  ['7.5', 'Elongation after fracture', mill],
  ['7.6', 'Surface condition', 'Drawing v4'],
  ['7.8', 'Internal soundness', `${mill} v2`],
  ['8.1', 'Test unit', `${impact} v2`],
  ['8.3', 'Sampling and test pieces', `${impact} v2`],
  ['9.2', 'Traceability', spec],
  ['10.2', 'Retests', `${impact} v2`],
  ['11.1', 'Inspection document content', `${mill} v2`],
  ['12.1', 'Declaration of performance', spec]
].map(([clause, name, file]) => ({ clause, name, file }))

export const requirements = (total) => allRequirements.slice(0, total)

const wbGaps = [
  { clause: '7.7', name: 'Dimensions and tolerances', short: 'Dimensions and tolerances', reason: 'Conflict', file: 'Drawing v3', upload: 'Drawing', show: true },
  { clause: '8.2', name: 'Test lab accreditation', short: 'Test lab accreditation', reason: 'Insufficient', file: impact, upload: 'Test report', show: true },
  { clause: '7.3', name: 'Impact energy KV at −20 °C', short: 'Impact energy', reason: 'No evidence', file: 'Test report', upload: 'Test report' },
  { clause: '7.4', name: 'Weldability, carbon equivalent', short: 'Weldability', reason: 'No evidence', file: mill, upload: mill }
]

const wbChanges = [
  { clause: '7.3', name: 'Impact test for the 16 mm flange', short: 'Impact test for the 16 mm flange', reason: 'Insufficient', file: impact, upload: impact },
  { clause: '8.2', name: 'Signed drawing', short: 'Signed drawing', reason: 'Insufficient', file: 'Drawing v4', upload: 'Signed drawing' }
]

const noEvidence = (count, total) =>
  requirements(total)
    .slice(-count)
    .map(({ clause, name, file }) => {
      const upload = file.replace(/ v\d$/, '').replace(impact, 'Test report')
      return { clause, name, short: name, reason: 'No evidence', file: upload, upload }
    })

export const newFiles = {
  Drawing: { name: 'drawing_v4.dwg', meta: 'Drawing, 3 sheets', prefix: true },
  'Test report': { name: 'Impact-test-report_v2.pdf', meta: 'Test report, 11 pages' },
  'Mill certificate': { name: 'Mill-certificate_v2.pdf', meta: 'Mill certificate, 2 pages' },
  'Technical specification': { name: 'technical-specification_v2.pdf', meta: 'Technical specification, 14 pages', prefix: true },
  'Impact test report': { name: 'Impact-test-report_v3.pdf', meta: 'Test report, 14 pages' },
  'Signed drawing': { name: 'drawing_v5_signed.pdf', meta: 'Drawing, 3 sheets, signed', prefix: true }
}

export const firstFiles = (code) => [
  { name: `${code}_technical-specification.pdf`, meta: 'Technical specification, 12 pages', size: '2.4 MB' },
  { name: `${code}_drawing_v3.dwg`, meta: 'Drawing, 3 sheets', size: '8.1 MB' },
  { name: 'Lab_test-report_2026-10.pdf', meta: 'Test report, 9 pages', size: '8.4 MB' },
  { name: 'Mill-certificate_scan.jpg', meta: 'Mill certificate, 1 page', size: '1.2 MB' }
]

export const fixedFiles = (code) => [
  { name: `${code}_technical-specification.pdf`, meta: 'Technical specification, 12 pages' },
  { name: `${code}_drawing_v4.dwg`, meta: 'Drawing, 3 sheets' },
  { name: 'Impact-test-report_v2.pdf', meta: 'Test report, 11 pages' },
  { name: 'Mill-certificate_v2.pdf', meta: 'Mill certificate, 2 pages' }
]

export const standards = {
  'EN 10025-2': { full: 'EN 10025-2:2019', total: 22 },
  'EN 1090-1': { full: 'EN 1090-1:2009+A1:2011', total: 16 },
  'EN 10219-1': { full: 'EN 10219-1:2006', total: 19 },
  'EN 14399-1': { full: 'EN 14399-1:2015', total: 14 },
  'EN 10248-1': { full: 'EN 10248-1:1995', total: 15 }
}

const build = ({ code, name, standard = 'EN 10025-2', gaps = 0, stage = 'issues', files, ...rest }) => {
  const { total } = standards[standard]
  const isWb = code === 'WB-240'
  return {
    id: code.toLowerCase(),
    code,
    name,
    standard,
    stage,
    total,
    family: 'Structural steel beams',
    familyNote: 'structural steel beams',
    owner: 'Emily Carter',
    created: 'Nov 20, 2026',
    updated: 'Nov 20',
    date: '2026-11-20',
    gaps: isWb ? structuredClone(wbGaps) : noEvidence(gaps, total),
    changes: structuredClone(wbChanges),
    done: [],
    uploads: {},
    files: files ?? (gaps || isWb ? firstFiles(code) : fixedFiles(code)),
    analyses: 1,
    cycle: 1,
    body: 'CertiBuild Europe',
    caseNumber: 'CB-2026-1187',
    submitted: 'Nov 21, 2026',
    certificate: 'CB-2027-0042',
    events: [],
    ...rest
  }
}

export const newMaterial = (options) => build({ updated: 'Just now', date: '2026-11-21', created: 'Nov 21, 2026', ...options })

export const materials = () => [
  build({ code: 'WB-240', name: 'WB-240 Welded steel beam', updated: '2 hours ago', date: '2026-11-21' }),
  build({
    code: 'HEB-300',
    name: 'HEB-300 Hot-rolled beam',
    gaps: 11,
    status: 'In progress',
    owner: 'Tom Greaver',
    updated: 'Yesterday',
    note: '11 of 22 requirements passed',
    created: 'Nov 12, 2026'
  }),
  build({
    code: 'CB-40',
    name: 'CB-40 Column base plate',
    standard: 'EN 1090-1',
    stage: 'analyzing',
    owner: 'Jake Miller',
    updated: 'Just now',
    date: '2026-11-21',
    note: '9 of 14 files checked',
    family: 'Structural components',
    familyNote: 'structural components',
    files: firstFiles('CB-40'),
    gaps: 3
  }),
  build({
    code: 'CP-12',
    name: 'CP-12 Connection plate',
    standard: 'EN 1090-1',
    stage: 'passed',
    updated: 'Nov 18',
    date: '2026-11-18',
    family: 'Structural components',
    familyNote: 'structural components',
    created: 'Oct 28, 2026'
  }),
  build({
    code: 'RHS-120',
    name: 'RHS-120 Hollow section',
    standard: 'EN 10219-1',
    stage: 'review',
    owner: 'Rachel Moore',
    updated: 'Nov 12',
    date: '2026-11-12',
    family: 'Hollow sections',
    familyNote: 'hollow sections',
    caseNumber: 'CB-2026-1142',
    submitted: 'Nov 12, 2026',
    created: 'Oct 6, 2026'
  }),
  build({
    code: 'AB-16',
    name: 'AB-16 Anchor bolt set',
    standard: 'EN 14399-1',
    stage: 'certified',
    owner: 'Tom Greaver',
    updated: 'Oct 2',
    date: '2026-10-02',
    family: 'Fasteners',
    familyNote: 'fasteners',
    note: 'Valid until Oct 2, 2029',
    validUntil: 'Oct 2, 2029',
    certificate: 'CB-2026-0987',
    caseNumber: 'CB-2026-0911',
    created: 'Jun 3, 2023'
  }),
  build({
    code: 'SP-08',
    name: 'SP-08 Steel sheet pile',
    standard: 'EN 10248-1',
    stage: 'renew-check',
    listOwner: 'Rachel Moore',
    updated: 'Sep 27',
    date: '2026-09-27',
    note: 'Requested changes',
    family: 'Steel sheet piles',
    familyNote: 'steel sheet piles',
    certificate: 'CB-2023-0418',
    caseNumber: 'CB-2023-0311',
    created: 'Sep 2, 2023'
  }),
  build({
    code: 'IPE-200',
    name: 'IPE-200 Rolled beam',
    stage: 'certified',
    updated: 'Sep 14',
    date: '2026-09-14',
    note: 'Valid until Mar 14, 2028',
    validUntil: 'Mar 14, 2028',
    certificate: 'CB-2025-0311',
    caseNumber: 'CB-2025-0204',
    created: 'Jan 15, 2025'
  }),
  build({
    code: 'TR-15',
    name: 'TR-15 Roof truss',
    standard: 'EN 1090-1',
    gaps: 5,
    status: 'In progress',
    owner: 'Tom Greaver',
    updated: 'Sep 9',
    date: '2026-09-09',
    family: 'Structural components',
    familyNote: 'structural components'
  }),
  build({
    code: 'ST-07',
    name: 'ST-07 Steel staircase',
    standard: 'EN 1090-1',
    stage: 'review',
    owner: 'Jake Miller',
    updated: 'Sep 3',
    date: '2026-09-03',
    family: 'Structural components',
    familyNote: 'structural components',
    caseNumber: 'CB-2026-1036',
    submitted: 'Sep 3, 2026'
  }),
  build({
    code: 'CHS-88',
    name: 'CHS-88 Round hollow section',
    standard: 'EN 10219-1',
    gaps: 8,
    status: 'In progress',
    owner: 'Rachel Moore',
    updated: 'Aug 26',
    date: '2026-08-26',
    family: 'Hollow sections',
    familyNote: 'hollow sections'
  }),
  build({
    code: 'SW-20',
    name: 'SW-20 Sheet pile wall',
    standard: 'EN 10248-1',
    gaps: 6,
    owner: 'Tom Greaver',
    updated: 'Aug 19',
    date: '2026-08-19',
    family: 'Steel sheet piles',
    familyNote: 'steel sheet piles'
  })
]

export const requirementDetails = {
  '7.7': {
    text: 'Drawing v3 shows a flange thickness of 6 mm. The technical specification states 8 mm. Both files describe the same beam, so one value is wrong.',
    facts: [
      ['Drawing v3', '6 mm flange thickness'],
      ['Technical specification', '8 mm flange thickness']
    ],
    asks: 'Dimensions and tolerances must follow EN 10034 for I and H sections. All files for the material must state the same values.',
    askFacts: [
      ['Standard', 'EN 10034', 'book-open'],
      ['Applies to', 'Flange and web thickness'],
      ['Tolerance', '± 1 mm for 8 mm flanges']
    ],
    fix: ['Check which value is right with your engineer', 'Correct the file, mark this requirement as done and upload the new file']
  },
  '8.2': {
    text: 'The impact test report doesn’t show the accreditation number of the lab. Without it the certification body can’t accept the results.',
    facts: [
      ['Found', 'Lab name and address'],
      ['Missing', 'ISO/IEC 17025 number']
    ],
    asks: 'Tests must be done by a lab accredited to EN ISO/IEC 17025 for the test method used.',
    askFacts: [
      ['Standard', 'EN ISO/IEC 17025', 'book-open'],
      ['Applies to', 'All mechanical tests']
    ],
    fix: ['Ask the lab for a report with its accreditation number', 'Mark this requirement as done and upload the new report']
  },
  '7.3': {
    text: 'No file shows impact energy values at −20 °C for this material.',
    facts: [
      ['Files checked', '4'],
      ['Usually proven by', 'Test report']
    ],
    asks: 'Charpy V-notch impact energy for S355J2 at −20 °C must be at least 27 J. The value is the average of 3 test specimens.',
    askFacts: [
      ['Threshold', '≥ 27 J at −20 °C'],
      ['Applies to', 'S355J2, thickness up to 150 mm'],
      ['Test method', 'EN ISO 148-1']
    ],
    fix: ['Order an impact test from an accredited lab', 'Mark this requirement as done and upload the test report']
  },
  '7.4': {
    text: 'The scan of the mill certificate can’t be read in the row with the carbon equivalent.',
    facts: [
      ['Mill certificate', 'Low-quality scan'],
      ['Missing', 'CEV value']
    ],
    asks: 'The carbon equivalent (CEV) of S355J2 must be 0.45 or lower for thickness up to 30 mm.',
    askFacts: [
      ['Threshold', '≤ 0.45, t ≤ 30 mm'],
      ['Applies to', 'All weldable grades']
    ],
    fix: ['Ask the steel mill for a digital certificate', 'Mark this requirement as done and upload the new file']
  }
}

export const changeDetails = {
  '7.3': {
    text: 'Add an impact test at −20 °C for the 16 mm flange. The current test report covers only 8 mm samples.',
    facts: [
      ['Tested now', '8 mm samples'],
      ['Needed', '16 mm flange, 3 specimens']
    ],
    asks: 'Charpy V-notch impact energy at −20 °C must be at least 27 J for every product thickness you supply.',
    askFacts: [
      ['Threshold', '≥ 27 J at −20 °C'],
      ['Applies to', 'All thicknesses up to 150 mm'],
      ['Test method', 'EN ISO 148-1']
    ],
    fix: ['Order an impact test for the 16 mm flange from an accredited lab', 'Mark this change as done and upload the new test report']
  },
  '8.2': {
    text: 'Drawing v4 has no designer signature. Send the same drawing with a signature and a date.',
    facts: [
      ['Now', 'Drawing v4, not signed'],
      ['Needed', 'Signature and date on every sheet']
    ],
    asks: 'Manufacturing drawings in the evidence package must be approved by the responsible designer.',
    askFacts: [
      ['Applies to', 'All drawings'],
      ['Signature', 'Handwritten or qualified electronic']
    ],
    fix: ['Ask the designer to sign the drawing', 'Mark this change as done and upload the signed drawing']
  }
}

export const defaultDetails = ({ name, file }) => ({
  text: `No file proves “${name}” for this material yet.`,
  facts: [['Usually proven by', file]],
  asks: `The manufacturer must show that the material meets the clause “${name}”.`,
  askFacts: [['Applies to', 'All products in the scope of the standard']],
  fix: [`Prepare the file: ${file.toLowerCase()}`, 'Mark this requirement as done and upload the file']
})
