// ============================================
// 1. constants.js
// Location: client/src/utils/constants.js
// ============================================

export const INDUSTRIES = [
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'finance', label: 'Finance' },
  { value: 'software', label: 'Software' },
  { value: 'education', label: 'Education' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'other', label: 'Other' }
];

export const COMPANY_SIZES = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '500+', label: '500+ employees' }
];

export const CLOUD_PROVIDERS = [
  { value: 'aws', label: 'AWS' },
  { value: 'azure', label: 'Azure' },
  { value: 'gcp', label: 'GCP' },
  { value: 'other', label: 'Other' },
  { value: 'none', label: 'None' }
];

export const REGULATIONS = [
  { value: 'ISO27001:2022', label: 'ISO 27001:2022' },
  { value: 'GDPR', label: 'GDPR' },
  { value: 'HIPAA', label: 'HIPAA' },
  { value: 'PCI-DSS', label: 'PCI DSS' },
  { value: 'SOC2', label: 'SOC 2' },
  { value: 'LOCAL', label: 'Local Law' }
];

export const DATA_TYPES = [
  { value: 'PII', label: 'PII (Personal Identifiable Information)' },
  { value: 'PHI', label: 'PHI (Protected Health Information)' },
  { value: 'FINANCIAL', label: 'Financial Data' },
  { value: 'CARDHOLDER', label: 'Cardholder Data' },
  { value: 'IP', label: 'Intellectual Property' },
  { value: 'OTHER', label: 'Other Sensitive Data' }
];

export const BACKUP_FREQUENCIES = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' }
];

export const REVIEW_FREQUENCIES = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'semi-annually', label: 'Semi-Annually' },
  { value: 'annually', label: 'Annually' }
];

export const DATA_CLASSIFICATIONS = [
  { value: 'public', label: 'Public' },
  { value: 'internal', label: 'Internal' },
  { value: 'confidential', label: 'Confidential' },
  { value: 'restricted', label: 'Restricted' }
];

export const ENCRYPTION_STANDARDS = [
  { value: 'AES-128', label: 'AES-128' },
  { value: 'AES-256', label: 'AES-256' },
  { value: 'RSA-2048', label: 'RSA-2048' },
  { value: 'RSA-4096', label: 'RSA-4096' }
];

export const USER_ROLES = [
  { value: 'owner', label: 'Owner', description: 'Full system access' },
  { value: 'admin', label: 'Admin', description: 'Manage users and settings' },
  { value: 'editor', label: 'Editor', description: 'Create and edit policies' },
  { value: 'viewer', label: 'Viewer', description: 'View and download only' },
  { value: 'auditor', label: 'Auditor', description: 'Read-only with audit access' }
];

export const DOCUMENT_FORMATS = [
  { value: 'pdf', label: 'PDF', mime: 'application/pdf' },
  { value: 'docx', label: 'DOCX', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { value: 'markdown', label: 'Markdown', mime: 'text/markdown' },
  { value: 'zip', label: 'ZIP Archive', mime: 'application/zip' }
];

export const DOCUMENT_STATUS = {
  DRAFT: 'draft',
  APPROVED: 'approved',
  ARCHIVED: 'archived',
  PENDING: 'pending'
};

export const ISO_CONTROLS = [
  { code: 'A.5.1', title: 'Information Security Policy', category: 'Organizational' },
  { code: 'A.5.15', title: 'Access Control', category: 'Organizational' },
  { code: 'A.5.33', title: 'Incident Response', category: 'Organizational' },
  { code: 'A.8.3', title: 'Information Backup', category: 'Technological' },
  { code: 'A.8.4', title: 'Event Logging', category: 'Technological' },
  { code: 'A.8.9', title: 'Configuration Management', category: 'Technological' }
];

export const API_ENDPOINTS = {
  AUTH: {
    OTP_START: '/auth/otp/start',
    OTP_VERIFY: '/auth/otp/verify',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh'
  },
  ORG: {
    GET: '/org',
    UPDATE: '/org'
  },
  ASSESSMENT: {
    GET_QUESTIONS: '/questionnaire',
    SUBMIT_RESPONSES: '/responses'
  },
  RECOMMENDATIONS: {
    RUN: '/recommendations/run',
    LATEST: '/recommendations/latest'
  },
  DOCUMENTS: {
    RENDER: '/documents/render',
    GET: '/documents/:id',
    LIST: '/documents'
  },
  DOWNLOADS: {
    CREATE: '/downloads',
    LIST: '/downloads'
  }
};

export const ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    VERIFY: '/auth/verify'
  },
  DASHBOARD: '/dashboard',
  ORGANIZATION: '/organization',
  ASSESSMENT: '/assessment',
  RECOMMENDATIONS: '/recommendations',
  POLICY_BUILDER: '/policy-builder',
  DOWNLOADS: '/downloads',
  SETTINGS: '/settings',
  ADMIN: '/admin'
};