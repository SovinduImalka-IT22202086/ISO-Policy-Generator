// ISMS Questions with Mappings
// Location: client/src/data/ismsQuestions.js
// ============================================
export const ismsQuestions = [
  {
    id: 'q1',
    category: 'Information Security Governance',
    question: 'Do you have a formal Information Security Policy in place?',
    type: 'radio',
    options: ['Yes', 'No', 'In Progress'],
    mappedPolicies: [
      { id: 'pol_001', name: 'Information Security Policy', type: 'policy' },
      { id: 'pol_002', name: 'ISMS Scope Document', type: 'document' },
      { id: 'pol_003', name: 'Statement of Applicability', type: 'document' }
    ]
  },
  {
    id: 'q2',
    category: 'Human Resource Security',
    question: 'Are employees trained and aware of acceptable usage of IT resources?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_004', name: 'Acceptable Usage Policy', type: 'policy' },
      { id: 'pol_005', name: 'Human Resource Security', type: 'policy' },
      { id: 'pol_006', name: 'Security Awareness and Training Procedure', type: 'procedure' }
    ]
  },
  {
    id: 'q3',
    category: 'Asset Management',
    question: 'Do you manage and classify information assets?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_007', name: 'Information Assets Management', type: 'policy' },
      { id: 'pol_008', name: 'Information Assets Inventory', type: 'document' },
      { id: 'pol_009', name: 'Asset Movement Register', type: 'document' }
    ]
  },
  {
    id: 'q4',
    category: 'Risk Management',
    question: 'Is there a process for assessing and treating information security risks?',
    type: 'radio',
    options: ['Yes', 'No', 'In Progress'],
    mappedPolicies: [
      { id: 'pol_010', name: 'Information Security Risk Assessment', type: 'policy' },
      { id: 'pol_011', name: 'IS Risk Assessment and Treatment', type: 'procedure' },
      { id: 'pol_012', name: 'IS Risk Register for Projects', type: 'document' }
    ]
  },
  {
    id: 'q5',
    category: 'Incident Management',
    question: 'Do you have a defined process for handling security incidents?',
    type: 'radio',
    options: ['Yes', 'No', 'In Progress'],
    mappedPolicies: [
      { id: 'pol_013', name: 'Information Security Incident Management', type: 'policy' },
      { id: 'pol_014', name: 'Incident Log', type: 'document' },
      { id: 'pol_015', name: 'Log Management', type: 'procedure' }
    ]
  },
  {
    id: 'q6',
    category: 'Business Continuity',
    question: 'Are backups performed and monitored regularly?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_016', name: 'Backup and Recovery', type: 'policy' },
      { id: 'pol_017', name: 'Backup Schedule', type: 'document' },
      { id: 'pol_018', name: 'Offsite Backup Movement Register', type: 'document' }
    ]
  },
  {
    id: 'q7',
    category: 'Operations Management',
    question: 'Do you have a change and release management process?',
    type: 'radio',
    options: ['Yes', 'No', 'In Progress'],
    mappedPolicies: [
      { id: 'pol_019', name: 'Change and Release Management', type: 'policy' },
      { id: 'pol_020', name: 'Service Level Management', type: 'policy' },
      { id: 'pol_021', name: 'Service Level Catalogue', type: 'document' }
    ]
  },
  {
    id: 'q8',
    category: 'Access Control',
    question: 'Are passwords managed securely across systems?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_022', name: 'Password Management', type: 'policy' },
      { id: 'pol_023', name: 'System Access Control', type: 'policy' }
    ]
  },
  {
    id: 'q9',
    category: 'System Development & Maintenance',
    question: 'Do you follow secure coding practices in software development?',
    type: 'radio',
    options: ['Yes', 'No', 'Not Applicable'],
    mappedPolicies: [
      { id: 'pol_024', name: 'Secure Development Lifecycle', type: 'policy' },
      { id: 'pol_025', name: 'Secure Coding Practices', type: 'procedure' },
      { id: 'pol_026', name: 'Change and Release Management', type: 'policy' }
    ]
  },
  {
    id: 'q10',
    category: 'Supplier Relationships',
    question: 'Are third-party vendors assessed for information security risks?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_027', name: 'Third-Party Security Management', type: 'policy' },
      { id: 'pol_028', name: 'Vendor Issue Tracker', type: 'document' },
      { id: 'pol_029', name: 'Legal, Regulatory and Contractual Requirements', type: 'policy' }
    ]
  },
  {
    id: 'q11',
    category: 'Cryptography',
    question: 'Do you have a process for managing cryptographic keys?',
    type: 'radio',
    options: ['Yes', 'No', 'Not Applicable'],
    mappedPolicies: [
      { id: 'pol_030', name: 'Cryptographic and Key Management', type: 'policy' },
      { id: 'pol_031', name: 'Information Security Policy', type: 'policy' },
      { id: 'pol_032', name: 'Log Management', type: 'procedure' }
    ]
  },
  {
    id: 'q12',
    category: 'Physical & Environmental Security',
    question: 'Is there a procedure for handling and disposing of media securely?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_033', name: 'Media Handling and Disposal', type: 'policy' },
      { id: 'pol_034', name: 'Media Disposal Register', type: 'document' },
      { id: 'pol_035', name: 'Information Assets Management', type: 'policy' }
    ]
  },
  {
    id: 'q13',
    category: 'Operations Management',
    question: 'Do you monitor system performance and capacity thresholds?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_036', name: 'Performance, Availability and Capacity Management', type: 'policy' },
      { id: 'pol_037', name: 'Capacity and Threshold Values', type: 'document' },
      { id: 'pol_038', name: 'Log Management', type: 'procedure' }
    ]
  },
  {
    id: 'q14',
    category: 'Information Security Governance',
    question: 'Are roles and responsibilities for information security clearly defined?',
    type: 'radio',
    options: ['Yes', 'No', 'In Progress'],
    mappedPolicies: [
      { id: 'pol_039', name: 'Information Security Roles and Responsibilities Procedure', type: 'procedure' },
      { id: 'pol_040', name: 'ISC Terms of Reference', type: 'document' },
      { id: 'pol_041', name: 'Competency Plan', type: 'document' }
    ]
  },
  {
    id: 'q15',
    category: 'Information Security Governance',
    question: 'Do you maintain and review ISMS objectives regularly?',
    type: 'radio',
    options: ['Yes', 'No', 'Partially'],
    mappedPolicies: [
      { id: 'pol_042', name: 'ISMS Objectives and Dashboard', type: 'document' },
      { id: 'pol_043', name: 'Statement of Applicability', type: 'document' },
      { id: 'pol_044', name: 'ISMS Mandatory Procedure', type: 'procedure' }
    ]
  }
];
