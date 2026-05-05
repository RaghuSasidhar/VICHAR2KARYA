export const mockCases = [
  {
    id: 'wp-4521-2024',
    caseNumber: 'WP/4521/2024',
    court: 'High Court of Karnataka',
    parties: 'Revenue Dept. vs. M/s Lakeview Builders Pvt. Ltd.',
    date: '18 December 2024',
    type: 'compliance',
    typeLabel: 'Compliance order',
    extractedData: {
      metadata: [
        { id: 'caseNo', label: 'Case No', value: 'WP/4521/2024', certainty: 97, source: 'WRIT PETITION NO. 4521 OF 2024' },
        { id: 'dateOfOrder', label: 'Date of Order', value: '18 December 2024', certainty: 99, source: 'DATED THIS THE 18TH DAY OF DECEMBER 2024' },
        { id: 'court', label: 'Court', value: 'High Court of Karnataka', certainty: 99, source: 'IN THE HIGH COURT OF KARNATAKA AT BENGALURU' },
        { id: 'petitioner', label: 'Petitioner', value: 'State of Karnataka, Revenue Department', certainty: 94, source: '1. THE STATE OF KARNATAKA... REVENUE DEPARTMENT' },
        { id: 'respondent', label: 'Respondent', value: 'M/s Lakeview Builders Pvt. Ltd.', certainty: 94, source: 'M/S LAKEVIEW BUILDERS PVT. LTD.' }
      ],
      directions: [
        { id: 'dir-01', text: 'The Revenue Department shall ensure compliance with the land boundary demarcation order within 60 days of the date of this judgment.', certainty: 96 },
        { id: 'dir-02', text: 'The District Collector, Bengaluru Urban, shall personally supervise the survey operations and submit a compliance report to this Court.', certainty: 92 },
        { id: 'dir-03', text: 'If the Respondent interferes with the survey, the Revenue Department is directed to seek police assistance immediately.', certainty: 88 }
      ],
      timelines: [
        { id: 'tl-1', type: 'danger', date: '17 Feb 2025', desc: 'Compliance deadline (60 days from order)' },
        { id: 'tl-2', type: 'danger', date: '24 Feb 2025', desc: 'Compliance report due to Court' },
        { id: 'tl-3', type: 'warning', date: '18 Mar 2025', desc: 'Appeal limitation period expires (90 days)' }
      ]
    },
    actionPlan: [
      {
        id: 'act-1',
        type: 'comply',
        typeLabel: 'Compliance Required',
        title: 'Execute land boundary demarcation within stipulated period',
        legalBasis: 'Para 3 of the judgment directs the Revenue Department to comply with the land boundary demarcation order within 60 days of the date of this judgment.',
        deadline: '17 February 2025',
        dept: 'Revenue Department',
        officer: 'District Collector, Bengaluru Urban'
      },
      {
        id: 'act-2',
        type: 'appeal',
        typeLabel: 'Appeal — Consideration Required',
        title: 'Evaluate filing an SLP before the Supreme Court of India',
        legalBasis: "The order is adverse to the department's position. The statutory appeal window under Article 136 of the Constitution of India is 90 days from the date of judgment (18 December 2024). The window closes on 18 March 2025.",
        deadline: '18 March 2025',
        dept: 'Law & Justice Department + Revenue Department',
        officer: 'Secretary (Law)',
        limitationWindow: '90 days under Article 136 of the Constitution of India'
      },
      {
        id: 'act-3',
        type: 'interim',
        typeLabel: 'Interim Action',
        title: 'Issue internal office memorandum to responsible officers',
        legalBasis: 'Standard compliance protocol. Set internal deadline tracker. Prepare compliance affidavit for court submission. Initiate interdepartmental coordination.',
        deadline: '17 February 2025',
        dept: 'Revenue Department',
        officer: 'Section Officer (Legal Cell)'
      }
    ]
  },
  {
    id: 'cwp-1892-2024',
    caseNumber: 'CWP/1892/2024',
    court: 'High Court of Punjab & Haryana',
    parties: "Education Dept. vs. Punjab Teachers' Union",
    date: '05 January 2025',
    type: 'appeal',
    typeLabel: 'Appeal consideration',
    extractedData: {
      metadata: [
        { id: 'caseNo', label: 'Case No', value: 'CWP/1892/2024', certainty: 98, source: 'Case No. CWP/1892/2024' },
        { id: 'dateOfOrder', label: 'Date of Order', value: '05 January 2025', certainty: 99, source: 'Decided on: 05 January 2025' }
      ],
      directions: [
        { id: 'dir-01', text: 'The Education Department is directed to regularize the services of the petitioners within 3 months.', certainty: 95 }
      ],
      timelines: [
        { id: 'tl-1', type: 'danger', date: '05 Apr 2025', desc: 'Compliance deadline (3 months from order)' }
      ]
    },
    actionPlan: []
  },
  {
    id: 'pil-0033-2024',
    caseNumber: 'PIL/0033/2024',
    court: 'High Court of Delhi',
    parties: "Citizens' Forum for Urban Rights vs. MCD & Delhi Jal Board",
    date: '22 November 2024',
    type: 'urgent',
    typeLabel: 'Urgent directions',
    extractedData: {
      metadata: [
        { id: 'caseNo', label: 'Case No', value: 'PIL/0033/2024', certainty: 99, source: 'Writ Petition (Civil) No. 0033 of 2024' }
      ],
      directions: [
        { id: 'dir-01', text: 'Immediate stay on further construction at the disputed site.', certainty: 98 }
      ],
      timelines: [
        { id: 'tl-1', type: 'warning', date: '15 Dec 2024', desc: 'Next hearing date' }
      ]
    },
    actionPlan: []
  }
];
