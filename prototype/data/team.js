export const team = () => ({
  members: [
    { name: 'Emily Carter', role: 'Org Admin', materials: 'All', active: 'Now', date: '2026-11-21', you: true },
    { name: 'Tom Greaver', role: 'Compliance Manager', materials: 'All', active: '2 hours ago', date: '2026-11-21' },
    { name: 'Rachel Moore', role: 'Compliance Manager', materials: 'All', active: 'Yesterday', date: '2026-11-20' },
    { name: 'Jake Miller', role: 'Technical Contributor', materials: '3', active: 'Nov 17', date: '2026-11-17' },
    { name: 'Sarah Collins', role: 'Technical Contributor', materials: '1', active: 'Nov 2', date: '2026-11-02' }
  ],
  invites: [{ email: 'chris.walker@northbeam-steel.com', role: 'Technical Contributor', materials: 2, sent: 'Nov 19', date: '2026-11-19' }],
  links: [
    { name: 'Steel Lab Pittsburgh', material: 'WB-240 Welded steel beam', status: 'Used', expires: 'Nov 27', date: '2026-11-20' },
    { name: 'Ohio Test Center', material: 'HEB-300 Hot-rolled beam', status: 'Active', expires: 'Nov 25', date: '2026-11-18' }
  ]
})
