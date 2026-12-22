const standard = (label) => ({ label, icon: 'book-open' })
const file = (label) => ({ label, icon: 'document-text' })

const answers = [
  {
    match: /reviewer|asked? (me )?to (change|fix)/i,
    title: 'Reviewer comments',
    text: "The reviewer asked for two changes:\n\n1. An impact test for the 16 mm flange. The current report only covers 8 mm samples.\n2. Drawing v4 with the designer's signature.\n\nUpload both in Requirements & files, then submit the material again. One more review cycle is included.",
    sources: [standard('Review-report_CB-2026-1187.pdf, page 1'), file('Review-report_CB-2026-1187.pdf, page 3')]
  },
  {
    match: /7\.7/,
    title: '7.7 Dimensions and tolerances',
    text: "The drawing says the flange is 12 mm thick. The technical specification says 14 mm. The standard allows 1 mm either way, so the two files can't both be right.\n\nCheck which value is correct, fix the other file and upload it again.",
    sources: [standard('WB-240_drawing_v3.dwg, sheet 2'), file('WB-240_technical-specification.pdf, page 4')]
  },
  {
    match: /missing|before I can submit|ready to submit/i,
    title: 'Missing items for WB-240',
    text: 'Four requirements are still open:\n\n1. 7.7 Dimensions and tolerances: the drawing and the specification show different values.\n2. 8.2 Test lab accreditation: the report has no accreditation number.\n3. 7.3 Impact energy: there is no test at −20 °C.\n4. 7.4 Weldability: the mill certificate can’t be read.\n\nFix them, then run the analysis again.',
    sources: [standard('EN 10025-2:2019, clauses 7.3 to 8.2'), file('Lab_test-report_2026-10.pdf, page 3')]
  },
  {
    match: /8\.2|accredit/i,
    title: '8.2 Test lab accreditation',
    text: 'The impact test report names the lab but doesn’t show its ISO/IEC 17025 number. The certification body needs the number to accept the results.\n\nAsk the lab for a new copy with the number on the first page.',
    sources: [file('Lab_test-report_2026-10.pdf, page 1')]
  },
  {
    match: /7\.3|impact/i,
    title: '7.3 Impact energy',
    text: 'Clause 7.3 asks for at least 27 J at −20 °C for S355J2, measured on 3 specimens.\n\nA test report from an accredited lab proves it. A mill certificate type 3.1 with the values works too.',
    sources: [standard('EN 10025-2:2019, clause 7.3')]
  },
  {
    match: /7\.4|weldab/i,
    title: '7.4 Weldability',
    text: 'The mill certificate is a low-quality scan, so the carbon equivalent can’t be read. The value must be 0.45 or lower for plates up to 30 mm.\n\nUpload a sharper copy or a digital certificate.',
    sources: [standard('EN 10025-2:2019, clause 7.2'), file('Mill-certificate_scan.jpg')]
  },
  {
    match: /expire|renewal/i,
    title: 'Which certificates expire soon',
    text: 'One certificate expires this quarter: SP-08 Steel sheet pile, on Dec 20, 2026. Renewal usually takes 4 to 6 weeks, so start it now.\n\nThe other certificates are valid until 2028 or later.',
    sources: [file('CB-2023-0418_certificate.pdf, page 1')]
  },
  {
    match: /2025|changed?|update/i,
    title: 'What changed in the 2025 version',
    text: 'Five clauses changed. Three of them affect your materials:\n\n1. 7.2: the carbon equivalent limit goes from 0.45 to 0.43.\n2. 7.3: the impact test moves from −20 °C to −30 °C.\n3. 8.2: the inspection document must be digital.\n\nYour certificates stay valid until you renew them.',
    sources: [standard('EN 10025-2:2025, clauses 7.2, 7.3, 8.2')]
  },
  {
    match: /attention|action|week/i,
    title: 'Materials that need attention',
    text: 'Three materials need you this week:\n\n1. SP-08 Steel sheet pile: the certificate expires in 30 days.\n2. WB-240 Welded steel beam: AI found 4 issues.\n3. HEB-300 Hot-rolled beam: 11 requirements have no evidence.\n\nStart with SP-08, it has the closest deadline.',
    sources: [file('CB-2023-0418_certificate.pdf, page 1'), file('Lab_test-report_2026-10.pdf, page 3')]
  },
  {
    match: /which (of my )?materials use|old version/i,
    title: 'Materials on the 2019 version',
    text: 'Three materials use EN 10025-2:2019: WB-240 Welded steel beam, HEB-300 Hot-rolled beam and IPE-200 Rolled beam.\n\nIPE-200 is certified, so check it first. The other two can move to the 2025 version before you submit them.',
    sources: [standard('EN 10025-2:2019'), standard('EN 10025-2:2025')]
  },
  {
    match: /start a certification|submit/i,
    title: 'How to start a certification',
    text: 'Open a material where all requirements passed and choose Submit material. Pick a certification body, check the package and pay the fee.\n\nCP-12 Connection plate is ready now.',
    sources: []
  }
]

const fallback = {
  text: 'I checked your files and the standards you use. Everything I found is in the sources below. Open them to see the exact place.\n\nAsk about a material, a file or a clause if you need more detail.',
  sources: [standard('EN 10025-2:2019'), file('WB-240_technical-specification.pdf, page 4')]
}

export const answerTo = (question) => {
  const found = answers.find(({ match }) => match.test(question))
  return { title: question.replace(/\?$/, '').slice(0, 48), ...fallback, ...found, match: undefined }
}

const chat = (id, title, meta, group, question) => {
  const { text, sources } = answerTo(question)
  return { id, title, meta, group, messages: [{ role: 'user', text: question }, { role: 'assistant', text, sources }] }
}

export const chats = () => [
  chat('c1', 'Yield strength in WB-240', 'WB-240 Welded steel beam · 10:42', 'Today', 'Is the yield strength in WB-240 proven?'),
  chat('c2', 'Missing items for WB-240', 'WB-240 Welded steel beam · 09:15', 'Today', 'What is still missing before I can submit WB-240?'),
  chat('c3', 'Reviewer comments', 'WB-240 Welded steel beam · 16:20', 'Yesterday', 'What did the reviewer ask me to change?'),
  chat('c4', 'Which certificates expire soon', 'Home · 11:03', 'Yesterday', 'Which certificates expire soon?'),
  chat('c5', 'What changed in the 2025 version', 'EN 10025-2:2019 · Nov 28', 'Last 7 days', 'What changed in the 2025 version?'),
  chat('c6', 'Weldability for HEB-300', 'HEB-300 Hot-rolled beam · Nov 27', 'Last 7 days', 'How do I prove weldability for HEB-300?'),
  chat('c7', 'How to invite a lab', 'Settings · Nov 26', 'Last 7 days', 'How do I invite a lab?')
]

export const suggestions = {
  home: [
    'Which materials need my attention?',
    'Which certificates expire this quarter?',
    'What changed in the latest EN 10025-2?',
    'How do I start a certification?'
  ],
  material: [
    'What is still missing before I can submit WB-240?',
    'Why did clause 7.7 fail?',
    'Which file proves clause 7.3?'
  ],
  certification: ['What did the reviewer ask me to change?', 'When will the review finish?', 'Can I submit this material again?'],
  standards: ['What changed in the 2025 version?', 'Which materials use this standard?', 'Explain clause 7.3 in simple words'],
  notifications: [
    'Which notifications need action today?',
    'What does the EN 10025-2 update change for me?',
    'Which certificates expire soon?'
  ],
  settings: ['What can a Technical Contributor do?', 'How many AI analyses do I have left?', 'How do I invite a lab?']
}
