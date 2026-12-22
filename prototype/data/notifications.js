const type = (label) => ({ label, style: 'outlined' })
const material = (label) => ({ label, icon: 'cube', style: 'outlined' })

const past = (id, title, description, item, label, time, date, target) => ({
  id,
  severity: 'info',
  title,
  description,
  material: item,
  type: label,
  time,
  date,
  target
})

const earlier = [
  past('r4', 'Mill certificate expires soon', 'A new mill certificate was uploaded for IPE-200 Rolled beam.', 'IPE-200 Rolled beam', 'Evidence', 'Resolved by Emily Carter, Oct 12', '2026-10-12', '/materials/ipe-200/requirements'),
  past('r5', 'EN 10219-1 correction published', "Reviewed. The correction doesn't change any threshold.", 'RHS-120 Hollow section +1', 'Standard update', 'Reviewed by Tom Greaver, Oct 5', '2026-10-05', '/standards/en-10219-1'),
  past('r6', 'Surveillance audit is due', 'The audit for SP-08 Steel sheet pile passed on Sep 15.', 'SP-08 Steel sheet pile', 'Certificate', 'Resolved by Rachel Moore, Sep 16', '2026-09-16', '/materials/sp-08/certification'),
  past('r7', 'Test report is older than the scheme allows', 'A newer report was uploaded for TR-15 Roof truss.', 'TR-15 Roof truss', 'Evidence', 'Resolved by Tom Greaver, Sep 9', '2026-09-09', '/materials/tr-15/requirements'),
  past('r8', 'EN 14399-1 draft is open for comments', 'Reviewed. It is a draft, so nothing changes yet.', 'AB-16 Anchor bolt set', 'Standard update', 'Reviewed by Emily Carter, Aug 28', '2026-08-28', '/standards/en-14399-1'),
  past('r9', 'Drawing is newer than the certificate', 'The new drawing has no changes in the certified dimensions.', 'IPE-200 Rolled beam', 'Evidence', 'Resolved by Emily Carter, Aug 14', '2026-08-14', '/materials/ipe-200/requirements')
]

export const notifications = () => ({
  open: [
    {
      id: 'expiry',
      severity: 'critical',
      title: 'Certificate expires in 30 days',
      description:
        'The SP-08 Steel sheet pile certificate CB-2023-0418 (EN 10248-1) expires on Dec 20, 2026. Start the renewal now to avoid a gap in certification.',
      material: 'SP-08 Steel sheet pile',
      type: 'Certificate',
      time: 'Today',
      date: '2026-11-21',
      button: { label: 'Start renewal', leftIcon: 'arrow-path' },
      target: '/materials/sp-08'
    },
    {
      id: 'standard',
      severity: 'warning',
      title: 'EN 10025-2 has been updated',
      description:
        '3 requirements affecting your certified material may require review. Your certificate stays valid until you renew it.',
      material: 'IPE-200 Rolled beam +2',
      type: 'Standard update',
      time: 'Nov 18',
      date: '2026-11-18',
      button: { label: 'Review impact', leftIcon: 'document-chart-bar' },
      target: '/notifications/en-10025-2'
    },
    {
      id: 'evidence',
      severity: 'warning',
      title: 'Test report is older than the scheme allows',
      description:
        'The test report used for 2 requirements of RHS-120 Hollow section is past its validity period. Upload a newer report before the next surveillance audit.',
      material: 'RHS-120 Hollow section',
      type: 'Evidence',
      time: 'Nov 12',
      date: '2026-11-12',
      button: { label: 'Upload newer report', leftIcon: 'arrow-up-tray' },
      target: '/materials/rhs-120/requirements'
    }
  ],
  resolved: [
    {
      id: 'r1',
      severity: 'info',
      title: 'Certificate expires in 60 days',
      description: 'AB-16 Anchor bolt set renewed. New certificate valid until Oct 2, 2029.',
      material: 'AB-16 Anchor bolt set',
      type: 'Standard update',
      time: 'Resolved by Tom Greaver, Oct 2',
      date: '2026-10-02',
      target: '/materials/ab-16'
    },
    {
      id: 'r2',
      severity: 'info',
      title: 'No supporting evidence for a requirement',
      description: 'The new test report now supports impact energy at −20 °C for HEB-300 Hot-rolled beam.',
      material: 'HEB-300 Hot-rolled beam',
      type: 'Standard update',
      time: 'Resolved by Emily Carter, Nov 9',
      date: '2026-11-09',
      target: '/materials/heb-300/requirements'
    },
    {
      id: 'r3',
      severity: 'info',
      title: 'EN 1090-1 amendment published',
      description: "Reviewed. The amendment doesn't change any requirement your materials use.",
      material: 'CP-12 Connection plate +3',
      type: 'Standard update',
      time: 'Reviewed by Emily Carter, Oct 21',
      date: '2026-10-21',
      target: '/standards/en-1090-1'
    },
    ...earlier
  ]
})

export const notificationBadges = (item) => [material(item.material), type(item.type)]

export const homeNotifications = [
  {
    severity: 'critical',
    title: 'Certificate expires in 30 days',
    description: 'Start the renewal now so SP-08 stays certified.',
    badges: [material('SP-08 Steel sheet pile'), type('Standard update')],
    time: 'Certificate, today',
    button: { label: 'Start renewal', leftIcon: 'arrow-path' },
    target: '/materials/sp-08'
  },
  {
    severity: 'critical',
    title: 'AI found 4 issues in WB-240',
    description: 'A thickness conflict and missing test reports. Fix them before you submit.',
    badges: [material('WB-240 Welded steel beam'), type('Standard update')],
    time: 'Analysis, 5 minutes ago',
    button: { label: 'Review requirements', leftIcon: 'clipboard-document-list' },
    target: '/materials/wb-240/requirements'
  },
  {
    severity: 'warning',
    title: 'EN 10025-2 has been updated',
    description: '3 requirements affecting your certified material may require review.',
    badges: [material('IPE-200 Rolled beam +2'), type('Standard update')],
    time: 'Standard update, Nov 18',
    button: { label: 'Review impact', leftIcon: 'document-chart-bar' },
    target: '/notifications/en-10025-2'
  },
  {
    severity: 'warning',
    title: '11 requirements have no evidence',
    description: 'Upload test reports and certificates for HEB-300.',
    badges: [material('HEB-300 Hot-rolled beam'), type('Standard update')],
    time: 'Analysis, yesterday',
    button: { label: 'Upload files', leftIcon: 'arrow-up-tray' },
    target: '/materials/heb-300/requirements'
  },
  {
    severity: 'info',
    title: 'CP-12 is ready to submit',
    description: 'All 16 requirements passed. Choose a certification body and submit.',
    badges: [material('CP-12 Connection plate'), type('Standard update')],
    time: 'Analysis, Nov 25',
    button: { label: 'Submit material', leftIcon: 'paper-airplane' },
    target: '/materials/cp-12/submit'
  }
]
