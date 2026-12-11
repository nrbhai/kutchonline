export type ServiceIcon =
  | 'tax'
  | 'gst'
  | 'consultancy'
  | 'accounting'
  | 'internal-audit'
  | 'auditing'
  | 'project-finance'
  | 'ice-code'
  | 'certification'
  | 'agreements';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  category: 'tax' | 'audit' | 'finance' | 'legal';
  categoryLabel: string;
  idealFor: string;
  icon: ServiceIcon;
  summary: string;
  deliverables: string[];
  documents: string[];
  keywords: string[];
  imageKey: 'tax' | 'audit' | 'finance' | 'legal';
}

export const PRACTICE = {
  name: 'CA Ritu Punit Thacker',
  title: 'Chartered Accountant',
  role: 'Proprietor',
  firm: 'R. Navinchandra & Co.',
  addressLines: ['211, JV Square 2', 'Sanskarnagar', 'Bhuj'],
  fullAddress: '211, JV Square 2, Sanskarnagar, Bhuj',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=JV+Square+2%2C+Sanskar+Nagar%2C+Bhuj%2C+Gujarat+370001%2C+India',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=JV+Square+2%2C+Sanskar+Nagar%2C+Bhuj%2C+Gujarat+370001%2C+India',
  phoneDisplay: '+91 99253 14976',
  phoneHref: 'tel:+919925314976',
  whatsappDisplay: '99253 14976',
  whatsappNumber: '919925314976',
  whatsappBaseUrl: 'https://wa.me/919925314976',
  instagramHandle: '@ca_ritu_punit_thacker',
  instagramUrl:
    'https://www.instagram.com/ca_ritu_punit_thacker?hvrq=OWxjNzZoemR2N3Rt',
};

export function buildWhatsAppUrl(message: string): string {
  return `${PRACTICE.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export const CATEGORIES = [
  { id: 'all', label: 'All Services', count: 10 },
  { id: 'tax', label: 'Tax & GST', count: 2 },
  { id: 'audit', label: 'Audit & Accounting', count: 3 },
  { id: 'finance', label: 'Finance & Trade', count: 3 },
  { id: 'legal', label: 'Legal & Certification', count: 2 },
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'income-tax',
    number: '01',
    title: 'Income Tax',
    shortLabel: 'Incometax',
    category: 'tax',
    categoryLabel: 'Tax & GST',
    idealFor: 'Salaried, Professionals, HUFs, Firms & Companies',
    icon: 'tax',
    summary:
      'Strategic tax planning, accurate return filings, TDS compliance, and representation for individuals, professionals, firms, and companies.',
    deliverables: [
      'ITR filing (ITR-1 to ITR-7) & advance tax computation',
      'Capital gains, property & investment tax advisory',
      'TDS returns (24Q/26Q) & departmental notice replies',
    ],
    documents: [
      'PAN, Aadhaar & Form 26AS / AIS / TIS',
      'Form 16 / Bank statements & capital gains summary',
      'Books of accounts or business income summary',
    ],
    keywords: ['itr', 'tds', 'income tax', 'ais', '26as', 'tax planning', 'notice', 'capital gains'],
    imageKey: 'tax',
  },
  {
    id: 'gst',
    number: '02',
    title: 'GST Advisory & Filing',
    shortLabel: 'Gst',
    category: 'tax',
    categoryLabel: 'Tax & GST',
    idealFor: 'Traders, Manufacturers, E-Commerce & Service Providers',
    icon: 'gst',
    summary:
      'End-to-end Goods & Services Tax compliance including registration, periodic returns, input tax credit reconciliation, and annual filings.',
    deliverables: [
      'New GST registration, amendments & LUT filings',
      'GSTR-1, GSTR-3B & GSTR-9 / 9C annual compliance',
      'GSTR-2B ITC reconciliation & notice resolution',
    ],
    documents: [
      'PAN, Aadhaar, business address proof & bank details',
      'Monthly sales & purchase registers / e-invoices',
      'Previous GST portal credentials & notices (if any)',
    ],
    keywords: ['gst', 'gstr', 'itc', 'e-invoice', 'lut', 'registration', 'indirect tax'],
    imageKey: 'tax',
  },
  {
    id: 'business-consultancy',
    number: '03',
    title: 'Business Consultancy',
    shortLabel: 'Business Consultancy',
    category: 'finance',
    categoryLabel: 'Finance & Trade',
    idealFor: 'Founders, MSMEs, Startups & Family Enterprises',
    icon: 'consultancy',
    summary:
      'Practical financial and structural guidance for entrepreneurs, MSMEs, and family enterprises looking to formalize and scale sustainably.',
    deliverables: [
      'Entity structuring (Proprietorship, Partnership, LLP, Pvt Ltd)',
      'Working capital, pricing & profitability reviews',
      'Regulatory compliance calendar & growth roadmaps',
    ],
    documents: [
      'Current entity structure & revenue model overview',
      'Past 1–3 years financial statements (for existing units)',
      'Key expansion or restructuring objectives',
    ],
    keywords: ['business', 'consultancy', 'msme', 'startup', 'structuring', 'llp', 'advisory'],
    imageKey: 'finance',
  },
  {
    id: 'accounting-services',
    number: '04',
    title: 'Accounting Services',
    shortLabel: 'Accounting Services',
    category: 'audit',
    categoryLabel: 'Audit & Accounting',
    idealFor: 'SMEs, Retailers, Clinics, Trusts & Growing Ventures',
    icon: 'accounting',
    summary:
      'Clean, audit-ready books of accounts, periodic MIS reporting, and year-end financial finalization tailored to your operational workflow.',
    deliverables: [
      'Day-to-day bookkeeping & ledger scrutiny',
      'Trading, P&L account & Balance Sheet finalization',
      'Monthly MIS dashboards & receivable aging reports',
    ],
    documents: [
      'Bank statements, cash vouchers & expense bills',
      'Sales/purchase invoices & payroll records',
      'Prior year closing trial balance & asset schedule',
    ],
    keywords: ['accounting', 'bookkeeping', 'tally', 'mis', 'balance sheet', 'ledger', 'books'],
    imageKey: 'audit',
  },
  {
    id: 'internal-audit',
    number: '05',
    title: 'Internal Audit',
    shortLabel: 'Internal Audit',
    category: 'audit',
    categoryLabel: 'Audit & Accounting',
    idealFor: 'Mid-Sized Enterprises, Factories, Warehouses & Multi-Branch Units',
    icon: 'internal-audit',
    summary:
      'Independent evaluation of internal controls, operational efficiencies, and risk safeguards so leadership stays ahead of leakages.',
    deliverables: [
      'Process & internal financial control (IFC) reviews',
      'Inventory, procurement, payable & cash verification',
      'Risk-prioritized management audit reports',
    ],
    documents: [
      'Standard operating procedures (SOPs) & org chart',
      'Trial balance, stock registers & approval matrices',
      'Vendor contracts & key operational MIS reports',
    ],
    keywords: ['internal audit', 'controls', 'risk', 'sop', 'inventory', 'leakage', 'ifc'],
    imageKey: 'audit',
  },
  {
    id: 'auditing',
    number: '06',
    title: 'Auditing',
    shortLabel: 'Auditing',
    category: 'audit',
    categoryLabel: 'Audit & Accounting',
    idealFor: 'Companies, Tax-Audit Entities, Trusts & Institutions',
    icon: 'auditing',
    summary:
      'Thorough statutory and tax audits conducted with professional independence, precision, and full adherence to Indian accounting standards.',
    deliverables: [
      'Statutory audits & financial statement attestation',
      'Income Tax Audit under Section 44AB (Form 3CA/3CB-3CD)',
      'Charitable trust, NGO & society audits',
    ],
    documents: [
      'Finalized trial balance, ledgers & fixed asset register',
      'Statutory filings (TDS, GST, PF/ESIC reconciliations)',
      'Bank confirmation certificates & loan sanctions',
    ],
    keywords: ['auditing', 'statutory audit', 'tax audit', '44ab', '3cd', 'trust audit', 'assurance'],
    imageKey: 'audit',
  },
  {
    id: 'project-finance',
    number: '07',
    title: 'Project Finance',
    shortLabel: 'Project Finance',
    category: 'finance',
    categoryLabel: 'Finance & Trade',
    idealFor: 'Industrial Units, Traders, Infra & Expansion Borrowers',
    icon: 'project-finance',
    summary:
      'Bankable project reports, CMA data, and financial structuring to help businesses secure term loans and working capital facilities.',
    deliverables: [
      'Detailed Project Reports (DPR) & viability analysis',
      'CMA data & multi-year cash-flow / DSCR projections',
      'Term loan, CC/OD limit & subsidy documentation support',
    ],
    documents: [
      'Quotations for machinery/land & project cost breakup',
      'Past 3 years audited financials & ITRs (if existing)',
      'Promoter KYC, net worth & collateral details',
    ],
    keywords: ['project finance', 'cma', 'dpr', 'loan', 'term loan', 'working capital', 'bank', 'dscr'],
    imageKey: 'finance',
  },
  {
    id: 'ice-code',
    number: '08',
    title: 'ICE Code (Import-Export)',
    shortLabel: 'ICE code',
    category: 'finance',
    categoryLabel: 'Finance & Trade',
    idealFor: 'Exporters, Importers, Commodity Traders & Manufacturers',
    icon: 'ice-code',
    summary:
      'Streamlined Import Export Code (IEC / ICE) registration, DGFT portal updates, and trade compliance readiness for cross-border commerce.',
    deliverables: [
      'Fresh ICE / IEC registration on the DGFT portal',
      'Annual IEC KYC confirmation & profile modifications',
      'AD Code & export-import compliance orientation',
    ],
    documents: [
      'Firm/Individual PAN, Aadhaar & entity certificate',
      'Cancelled cheque & bank certificate for current account',
      'Office premises proof & digital signature (DSC)',
    ],
    keywords: ['ice code', 'iec', 'import', 'export', 'dgft', 'ad code', 'customs', 'trade'],
    imageKey: 'finance',
  },
  {
    id: 'certification-work',
    number: '09',
    title: 'Certification Work',
    shortLabel: 'Certification Work',
    category: 'legal',
    categoryLabel: 'Legal & Certification',
    idealFor: 'Visa Applicants, Borrowers, Tenders & Remittance Clients',
    icon: 'certification',
    summary:
      'Prompt, UDIN-verified Chartered Accountant certifications required by banks, embassies, government tenders, and foreign remittances.',
    deliverables: [
      'Net Worth, Turnover & Capital Adequacy Certificates',
      'Form 15CA / 15CB foreign remittance certification',
      'Bank, tender, utilization & visa financial certificates',
    ],
    documents: [
      'Supporting bank balances, property & investment proofs',
      'Audited financials / GST returns for turnover verification',
      'Remittance invoice / purpose code (for 15CB)',
    ],
    keywords: ['certification', 'udin', 'net worth', 'turnover', '15ca', '15cb', 'visa', 'tender'],
    imageKey: 'legal',
  },
  {
    id: 'agreements-and-deeds',
    number: '10',
    title: 'Agreements and Deeds',
    shortLabel: 'Agreements and Deeds',
    category: 'legal',
    categoryLabel: 'Legal & Certification',
    idealFor: 'Partners, Co-Founders, Landlords, Tenants & Businesses',
    icon: 'agreements',
    summary:
      'Clear, well-structured commercial drafting of partnership deeds, business contracts, and property documentation aligned with tax rules.',
    deliverables: [
      'Partnership deeds, retirement & reconstitution deeds',
      'LLP agreements, MOUs & vendor service contracts',
      'Commercial lease, rent & business transfer deeds',
    ],
    documents: [
      'KYC details of all executing parties & witnesses',
      'Agreed profit-sharing, capital & commercial terms',
      'Property/asset schedules & existing deeds (for amendments)',
    ],
    keywords: ['agreements', 'deeds', 'partnership deed', 'mou', 'llp agreement', 'lease', 'contract'],
    imageKey: 'legal',
  },
];

export const PILLAR_HIGHLIGHTS = [
  {
    key: 'tax' as const,
    eyebrow: '01 · Direct & Indirect Tax',
    title: 'Income Tax & GST Clarity',
    description:
      'Proactive compliance and strategic tax structuring for individuals, traders, professionals, and growing enterprises across Kutch and beyond.',
    services: ['Income Tax', 'GST Advisory & Filing'],
  },
  {
    key: 'audit' as const,
    eyebrow: '02 · Assurance & Books',
    title: 'Auditing, Internal Audit & Accounting',
    description:
      'Precision-led financial reporting, risk-focused internal audits, and statutory assurance that give business owners complete confidence.',
    services: ['Accounting Services', 'Internal Audit', 'Auditing'],
  },
  {
    key: 'finance' as const,
    eyebrow: '03 · Capital & Trade',
    title: 'Project Finance, Consultancy & ICE Code',
    description:
      'From bankable CMA projections and business structuring to DGFT ICE code onboarding for importers and exporters.',
    services: ['Business Consultancy', 'Project Finance', 'ICE Code'],
  },
  {
    key: 'legal' as const,
    eyebrow: '04 · Documentation & Attestation',
    title: 'Certification Work, Agreements & Deeds',
    description:
      'Timely CA certifications, 15CA/15CB filings, and meticulously drafted partnership deeds and commercial agreements.',
    services: ['Certification Work', 'Agreements and Deeds'],
  },
];
