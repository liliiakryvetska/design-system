import { requirements } from './materials.js'

const used = [
  {
    id: 'en-10025-2',
    code: 'EN 10025-2',
    full: 'EN 10025-2:2019',
    title: 'Hot rolled products of structural steels: non-alloy structural steels',
    description: 'Hot rolled products of structural steels. Part 2: Technical delivery conditions for non-alloy structural steels',
    version: '2019',
    newest: '2025',
    status: 'New version',
    total: 22,
    versions: [
      ['2025, Oct 14, 2026', 'Newest'],
      ['2019, Jun 2019', 'In use'],
      ['2004, Nov 2004', 'Withdrawn']
    ]
  },
  {
    id: 'en-1090-1',
    code: 'EN 1090-1',
    full: 'EN 1090-1:2009+A1:2011',
    title: 'Execution of steel structures: conformity assessment of structural components',
    version: '2009+A1:2011',
    status: 'Current',
    total: 16
  },
  {
    id: 'en-10219-1',
    code: 'EN 10219-1',
    full: 'EN 10219-1:2006',
    title: 'Cold formed welded structural hollow sections of non-alloy steels',
    version: '2006',
    status: 'Current',
    total: 19
  },
  {
    id: 'en-14399-1',
    code: 'EN 14399-1',
    full: 'EN 14399-1:2015',
    title: 'High-strength structural bolting assemblies for preloading',
    version: '2015',
    status: 'Current',
    total: 14
  },
  {
    id: 'en-10248-1',
    code: 'EN 10248-1',
    full: 'EN 10248-1:1995',
    title: 'Hot rolled steel sheet piling: technical delivery conditions',
    version: '1995',
    status: 'Under revision',
    total: 15
  }
]

const families = [
  ['EN 10025', 'Hot rolled products of structural steels', ['2019', '2004'], 6],
  ['EN 10210', 'Hot finished structural hollow sections', ['2006', '2019'], 3],
  ['EN 10088', 'Stainless steels', ['2014', '2009'], 5],
  ['EN 10204', 'Metallic products: types of inspection documents', ['2004'], 1],
  ['EN ISO 6892', 'Metallic materials: tensile testing', ['2019'], 4],
  ['EN ISO 148', 'Metallic materials: Charpy pendulum impact test', ['2016'], 3],
  ['EN ISO 15614', 'Qualification of welding procedures', ['2017', '2012'], 14],
  ['EN ISO 9606', 'Qualification testing of welders', ['2017', '2013'], 5],
  ['EN 14399', 'High-strength structural bolting assemblies', ['2015', '2018'], 10],
  ['EN 1993', 'Eurocode 3: design of steel structures', ['2005', '2022'], 14],
  ['EN 1992', 'Eurocode 2: design of concrete structures', ['2004', '2023'], 8],
  ['EN 1994', 'Eurocode 4: design of composite structures', ['2004'], 6],
  ['EN 197', 'Cement: composition and conformity criteria', ['2011', '2021'], 6],
  ['EN 206', 'Concrete: specification and conformity', ['2013'], 2],
  ['EN 12350', 'Testing fresh concrete', ['2019'], 12],
  ['EN 12390', 'Testing hardened concrete', ['2019', '2021'], 18],
  ['EN 13369', 'Common rules for precast concrete products', ['2018'], 1],
  ['EN 13501', 'Fire classification of construction products', ['2018', '2016'], 6],
  ['EN 1363', 'Fire resistance tests', ['2020'], 3],
  ['EN 13162', 'Thermal insulation products for buildings', ['2012'], 10],
  ['EN 14351', 'Windows and doors: performance characteristics', ['2006'], 2],
  ['EN 13830', 'Curtain walling: product standard', ['2015'], 1],
  ['EN 338', 'Structural timber: strength classes', ['2016'], 1],
  ['EN 14080', 'Timber structures: glued laminated timber', ['2013'], 1]
]

const others = () => {
  const list = []
  for (let round = 0; list.length < 407; round++)
    families.forEach(([code, title, versions, parts]) => {
      const part = round + 1
      if (list.length >= 407 || (part > parts && round < 18) || used.some((item) => item.code === `${code}-${part}`)) return
      const version = versions[part % versions.length]
      const name = parts === 1 && round === 0 ? code : `${code}-${part}`
      list.push({
        id: name.toLowerCase().replaceAll(' ', '-'),
        code: name,
        full: `${name}:${version}`,
        title: parts === 1 ? title : `${title}. Part ${part}`,
        version,
        status: 'Current',
        total: 10 + ((part * 7) % 15)
      })
    })
  return list
}

export const usedStandards = used
export const allStandards = [...used, ...others()]
export const findStandard = (id) => allStandards.find((standard) => standard.id === id)

const main = [
  ['7.2', 'Chemical composition (CEV)', '≤ 0.45 for S355J2, t ≤ 30 mm', 'Mill certificate'],
  ['7.3', 'Yield strength ReH', '≥ 355 MPa, t ≤ 16 mm', 'Test report'],
  ['7.3', 'Tensile strength Rm', '470 to 630 MPa', 'Test report'],
  ['7.3', 'Impact energy KV', '≥ 27 J at −20 °C', 'Test report'],
  ['7.4', 'Weldability', 'Suitable for welding', 'Specification'],
  ['7.7', 'Dimensions and tolerances', 'Per product standard', 'Drawings'],
  ['8.2', 'Inspection document', 'Type 3.1', 'Mill certificate'],
  ['10', 'Marking', 'Grade and heat number', 'Specification'],
  ['5.1', 'Steel grade designation', 'S355J2 or as ordered', 'Specification'],
  ['5.2', 'Delivery condition', '+AR, +N or +M', 'Specification'],
  ['6.1', 'Steelmaking process', 'Chosen by the maker', 'Mill certificate'],
  ['6.3', 'Deoxidation method', 'Fully killed', 'Mill certificate'],
  ['7.1', 'General requirements', 'Full scope declared', 'Specification'],
  ['7.5', 'Elongation after fracture', '≥ 22%, t ≤ 40 mm', 'Test report'],
  ['7.6', 'Surface condition', 'EN 10163, class A', 'Drawings'],
  ['7.8', 'Internal soundness', 'If ordered, EN 10160', 'Test report'],
  ['8.1', 'Test unit', '≤ 40 t per heat', 'Test report'],
  ['8.3', 'Sampling and test pieces', 'EN ISO 377', 'Test report'],
  ['9.2', 'Traceability', 'Heat number on each piece', 'Specification'],
  ['10.2', 'Retests', 'EN 10021', 'Test report'],
  ['11.1', 'Inspection document content', 'Actual test values', 'Mill certificate'],
  ['12.1', 'Declaration of performance', 'One per product type', 'Specification']
]
const sources = ['Mill certificate', 'Test report', 'Specification', 'Drawings']

export const clauses = (standard) =>
  (standard.id === 'en-10025-2'
    ? main
    : requirements(standard.total).map(({ clause, name }, index) => [clause, name, 'See the clause', sources[index % 4]])
  ).map(([clause, name, threshold, source], index) => ({ index, clause, name, threshold, source }))

export const changes = [
  { clause: '7.2', what: 'Carbon equivalent (CEV)', name: 'Chemical composition (CEV)', change: 'Changed', values: '≤ 0.45 → ≤ 0.43', affects: '3 materials', index: 0 },
  { clause: '7.3', what: 'Impact test temperature', name: 'Impact energy KV', change: 'Changed', values: '−20 °C → −30 °C', affects: '2 materials', index: 3 },
  { clause: '8.2', what: 'Inspection document', name: 'Inspection document', change: 'Changed', values: 'Paper 3.1 → digital 3.1', affects: '3 materials', index: 6 },
  { clause: '10', what: 'Marking', name: 'Marking', change: 'Added', values: 'None → product passport ID', affects: '3 materials', index: 7 },
  { clause: 'Ann. C', what: 'Alternative test method', name: 'Alternative test method', change: 'Removed', values: 'Allowed → withdrawn', affects: 'None' }
]

const changeNotes = {
  0: ['The carbon equivalent limit moves to 0.43. Check the value in your mill certificates.', '≤ 0.45'],
  3: ['The test temperature moves to −30 °C. Existing reports at −20 °C will need new evidence.', '−20 °C'],
  6: ['The paper certificate type 3.1 is replaced by a digital one with a signature.', 'Paper'],
  7: ['Each product also needs a product passport ID next to the grade and heat number.', 'None']
}

export const clauseDetails = (standard, item) => {
  const impact = standard.id === 'en-10025-2' && item.index === 3
  return {
    text: impact
      ? 'Charpy V-notch impact energy for S355J2 at −20 °C must be at least 27 J. The value is the average of 3 test specimens, and no single specimen may be below 19 J.'
      : `The manufacturer must prove “${item.name}” for every product in the scope of ${standard.code}.`,
    facts: [
      ['Threshold', item.threshold],
      ['Applies to', impact ? 'S355J2, thickness up to 150 mm' : 'All products in the scope'],
      ...(impact ? [['Test method', 'EN ISO 148-1']] : [])
    ],
    proof: {
      'Test report': ['Test report from an accredited lab', 'Or a mill certificate type 3.1 with test values'],
      'Mill certificate': ['Mill certificate type 3.1', 'Or a test report from an accredited lab'],
      Specification: ['Technical specification of the product', 'Or a signed declaration'],
      Drawings: ['Approved drawing with tolerances', 'Or an inspection report with measured values']
    }[item.source],
    change: standard.id === 'en-10025-2' ? changeNotes[item.index]?.[0] : undefined
  }
}
