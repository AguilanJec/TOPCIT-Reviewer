export const caseStudies = [
  {
    id: 'parcel-routing', module: 'software', title: 'Parcel routing at North Dock',
    context: 'North Dock is moving label validation into its parcel intake service. The rule accepts PK- followed by three ASCII digits. Valid parcels continue to routing and rejected parcels go to an exception queue. Each answer covers a separate deliverable for the release.',
    ids: ['software-objective-01', 'py-27', 'software-diagram-01', 'software-written-01']
  },
  {
    id: 'clinic-booking', module: 'software', title: 'A clinic scheduling release',
    context: 'Bay Clinic is rolling out self-service scheduling. Appointment durations range from 1 to 120 minutes. A requested booking can be confirmed, and a confirmed booking can be cancelled. One slot can have at most one confirmed booking.',
    ids: ['software-objective-02', 'py-30', 'software-diagram-02', 'software-written-02']
  },
  {
    id: 'receipt-release', module: 'software', title: 'A receipt service regression',
    context: 'The billing team traced a receipt total discrepancy to a staging candidate. The same pipeline builds, verifies and stages releases. The team needs to check the suspected defect and capture evidence before promoting a corrected build.',
    ids: ['software-objective-04', 'software-objective-03', 'software-diagram-03', 'software-written-03']
  },
  {
    id: 'market-ledger', module: 'data', title: 'Harbor Market’s order ledger',
    context: 'Harbor Market needs an auditable paid-revenue report. Its practice data includes customers, orders, lines and product prices in cents. Calculate the practice report using the bundled prices and paid orders, then consider how the reporting design can be verified.',
    ids: ['data-diagram-01', 'sql-market-13', 'data-objective-02', 'data-written-01']
  },
  {
    id: 'visit-billing', module: 'data', title: 'Bay Clinic billing coverage',
    context: 'Bay Clinic tracks completed encounters and optional invoices. A completed encounter can be unbilled or billed. An unpaid invoice is still an invoice. The bundled visits and invoices are the reporting sources.',
    ids: ['data-objective-04', 'sql-clinic-09', 'data-diagram-05', 'data-written-02']
  },
  {
    id: 'supplier-lineage', module: 'data', title: 'Civic procurement data refresh',
    context: 'A civic reporting service receives supplier files. Historic reports must remain reproducible even when suppliers rename or change codes. New imports go into staging before approved records reach reporting.',
    ids: ['data-objective-07', 'data-objective-08', 'data-diagram-12', 'data-written-03']
  },
  {
    id: 'harbor-reliability', module: 'systems', title: 'Harbor’s online service',
    context: 'Harbor is moving its public ordering system behind an edge proxy. Its API and database are private. The system uses snapshots and separate archived logs for recovery. Harbor has agreed to a 15-minute RPO and a two-hour RTO.',
    ids: ['systems-objective-01', 'systems-diagram-01', 'systems-diagram-02', 'systems-written-01']
  },
  {
    id: 'library-access', module: 'systems', title: 'A library network refresh',
    context: 'A library is replacing its branch catalog access paths. Branch machines use an application gateway, privileged users connect through a bastion, and the app delegates authentication to an identity provider. Staff changes must be reflected in access promptly.',
    ids: ['systems-objective-02', 'systems-diagram-04', 'systems-diagram-06', 'systems-written-02']
  },
  {
    id: 'clinic-continuity', module: 'systems', title: 'Clinic service continuity',
    context: 'Bay Clinic uses a passive replica during failover and local telemetry collectors for devices. The clinic wants to maintain service during outages and report health without exporting patient details.',
    ids: ['systems-objective-03', 'systems-diagram-07', 'systems-diagram-08', 'systems-written-03']
  },
  {
    id: 'museum-admission', module: 'business', title: 'Museum digital admission',
    context: 'A museum is piloting a digital admissions tool. Staff training and equipment setup precede the pilot. A late group check-in request competes with accessibility testing. The sponsor owns any launch trade-off.',
    ids: ['business-objective-01', 'business-diagram-01', 'business-diagram-02', 'business-written-01']
  },
  {
    id: 'fleet-support', module: 'business', title: 'A fleet support contract',
    context: 'A dispatch tool is supported by a vendor, but drivers report disruptions. The help desk escalates to operations. The contract defines a qualified response target for critical incidents and a separate monthly availability commitment.',
    ids: ['business-objective-02', 'business-diagram-04', 'business-objective-78', 'business-written-02']
  },
  {
    id: 'grant-reporting', module: 'business', title: 'Community training grant',
    context: 'A nonprofit grant tracks attendance by age band and district. Project partners request data to support reporting. The sponsor approves major changes and needs clear evidence that participant information is handled as agreed.',
    ids: ['business-objective-03', 'business-diagram-07', 'business-diagram-09', 'business-written-03']
  },
];
