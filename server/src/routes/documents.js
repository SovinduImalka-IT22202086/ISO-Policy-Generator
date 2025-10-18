const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, Numbering, LevelFormat, AlignmentType } = require('docx');
const archiver = require('archiver');
const { authenticate } = require('../middleware/auth');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const PizZip = require('pizzip');
const createReport = require('docx-templates').default;

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const DOCS_FILE = path.join(DATA_DIR, 'documents.json');
const TEMPLATES_FILE = path.join(DATA_DIR, 'templates.json');

try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }
try { fs.mkdirSync(UPLOADS_DIR, { recursive: true }); } catch (e) { /* ignore */ }

let documents = [];
try {
	if (fs.existsSync(DOCS_FILE)) {
		const raw = fs.readFileSync(DOCS_FILE, 'utf8');
		documents = JSON.parse(raw || '[]');
	}
} catch (err) {
	console.error('Failed to read documents file:', err);
	documents = [];
}

// Load uploaded templates
let uploadedTemplates = [];
try {
	if (fs.existsSync(TEMPLATES_FILE)) {
		const raw = fs.readFileSync(TEMPLATES_FILE, 'utf8');
		uploadedTemplates = JSON.parse(raw || '[]');
		console.log(`Loaded ${uploadedTemplates.length} uploaded templates`);
	}
} catch (err) {
	console.error('Failed to read templates file:', err);
	uploadedTemplates = [];
}

// Augment uploaded templates by scanning the uploads directory for files
try {
	const files = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
	const discovered = [];
	for (const f of files) {
		if (!f.isFile()) continue;
		const ext = path.extname(f.name).toLowerCase();
		if (!['.txt', '.md', '.docx', '.pdf'].includes(ext)) continue;
		const base = path.basename(f.name, ext);
		// Normalize base by removing trailing timestamp suffix like _1760112823871
		const baseCore = base.replace(/_[0-9]{10,}$/,'');
		// Derive title by replacing underscores with spaces
		const derivedTitle = baseCore.replace(/[_]+/g, ' ').trim();
		const entry = {
			title: derivedTitle,
			// prefer text content if .txt/.md
			content: ['.txt', '.md'].includes(ext) ? fs.readFileSync(path.join(UPLOADS_DIR, f.name), 'utf8') : undefined,
			extractedTextFile: ['.txt', '.md'].includes(ext) ? f.name : undefined,
			sourceFile: ['.docx', '.pdf'].includes(ext) ? f.name : undefined
		};
		discovered.push(entry);
	}
	if (discovered.length) {
		const existingTitles = new Set(uploadedTemplates.map(t => normalizeTitle(t.title || '')));
		for (const d of discovered) {
			const key = normalizeTitle(d.title || '');
			if (!key) continue;
			if (!existingTitles.has(key)) {
				uploadedTemplates.push(d);
				existingTitles.add(key);
			}
		}
		console.log(`Discovered ${discovered.length} templates from uploads directory. Total available: ${uploadedTemplates.length}`);
	}
} catch (e) {
	console.warn('Failed to scan uploads directory for templates:', e?.message || e);
}

// Helpers to normalize titles for fuzzy matching
function normalizeTitle(str = '') {
	return String(str)
		.toLowerCase()
		// replace common placeholders
		.replace(/\(company\s*name\)|\(company\)/gi, '')
		// remove version tokens like v1.0 or 1.0
		.replace(/\bv?\d+\.\d+\b/gi, '')
		// remove common suffix words that vary
		.replace(/\b(policy|procedure|document|template|doc|guideline|standard)\b/gi, '')
		// collapse non-alphanumerics to space
		.replace(/[^a-z0-9]+/gi, ' ')
		// trim and collapse spaces
		.replace(/\s+/g, ' ')
		.trim();
}

function getUploadedTemplateContent(t) {
	try {
		if (t && t.content && String(t.content).trim().length > 0) {
			return String(t.content);
		}
		// Try reading extracted text file if present
		if (t && t.extractedTextFile) {
			const filePath = path.isAbsolute(t.extractedTextFile)
				? t.extractedTextFile
				: path.join(UPLOADS_DIR, t.extractedTextFile);
			if (fs.existsSync(filePath)) {
				const raw = fs.readFileSync(filePath, 'utf8');
				if (raw && raw.trim().length > 0) return raw;
			}
		}
	} catch (e) {
		console.warn('Failed to read uploaded template content:', e?.message || e);
	}
	return '';
}

// Async version: also supports extracting text from DOCX/PDF when only sourceFile exists
async function getUploadedTemplateContentAsync(t) {
	try {
		// Prefer existing sync content first
		const sync = getUploadedTemplateContent(t);
		if (sync && sync.trim().length > 0) return sync;

		if (!t) return '';
		// Try DOCX/PDF source extraction
		if (t.sourceFile) {
			const srcPath = path.isAbsolute(t.sourceFile)
				? t.sourceFile
				: path.join(UPLOADS_DIR, t.sourceFile);
			if (fs.existsSync(srcPath)) {
				const ext = path.extname(srcPath).toLowerCase();
				if (ext === '.docx') {
					try {
						const result = await mammoth.extractRawText({ path: srcPath });
						if (result && result.value && result.value.trim().length > 0) return result.value;
					} catch (e) {
						console.warn('DOCX extract failed:', e?.message || e);
					}
				} else if (ext === '.pdf') {
					try {
						const data = fs.readFileSync(srcPath);
						const parsed = await pdfParse(data);
						if (parsed && parsed.text && parsed.text.trim().length > 0) return parsed.text;
					} catch (e) {
						console.warn('PDF extract failed:', e?.message || e);
					}
				}
			}
		}
	} catch (e) {
		console.warn('getUploadedTemplateContentAsync failed:', e?.message || e);
	}
	return '';
}

// Function to find uploaded template by policy name (fuzzy)
function findUploadedTemplate(policyName) {
	if (!policyName) return null;

	const searchNorm = normalizeTitle(policyName);

	let best = null;
	let bestScore = 0;

	for (const t of uploadedTemplates) {
		if (!t || !t.title) continue;
		const titleNorm = normalizeTitle(t.title);
		if (!titleNorm) continue;

		// Basic inclusion score
		let score = 0;
		if (titleNorm === searchNorm) score = 100;
		else if (titleNorm.includes(searchNorm)) score = Math.max(score, Math.round((searchNorm.length / titleNorm.length) * 90));
		else if (searchNorm.includes(titleNorm)) score = Math.max(score, Math.round((titleNorm.length / searchNorm.length) * 80));

		// Bonus if both contain key tokens (like 'log management')
		const tokens = searchNorm.split(' ');
		const overlap = tokens.filter(tok => tok && titleNorm.includes(tok)).length;
		score += overlap * 5;

		if (score > bestScore) {
			best = t;
			bestScore = score;
		}
	}

	return bestScore >= 30 ? best : null; // require a minimal score
}

function persistDocs() {
	try {
		fs.writeFileSync(DOCS_FILE, JSON.stringify(documents, null, 2), 'utf8');
	} catch (err) {
		console.error('Failed to write documents file:', err);
	}
}

// Helper: substitute placeholders in content based on variables
function substitutePlaceholders(text, variables = {}, policyName = '') {
	const org = variables.orgName || 'Your Organization';
	const dpo = variables.dpo || 'Data Protection Officer';
	const eff = variables.effectiveDate || new Date().toISOString().split('T')[0];
	let content = String(text || '')
		.replace(/\(Company\s*Name\)|\(Company\)/gi, org)
		.replace(/\[Organization\s*Name\]/gi, org)
		.replace(/\[DPO\s*Name\]/gi, dpo)
		.replace(/\[Effective\s*Date\]/gi, eff)
		.replace(/\{\{\s*organization\s*\}\}/gi, org)
		.replace(/\{\{\s*dpo\s*\}\}/gi, dpo)
		.replace(/\{\{\s*effectiveDate\s*\}\}/gi, eff);

	const header = `
# ${policyName || 'Policy'}

**Organization:** ${org}
**Effective Date:** ${eff}
**Document Owner:** ${dpo}
**Version:** v1.0

---

`;
	return header + content;
}

// Helper: reconstruct content for a document from uploaded template metadata or by fuzzy finding
function reconstructContentForDoc(doc) {
	try {
		let reconstructed = '';
		const meta = doc.uploadedTemplateMeta || {};
		if (meta && (meta.extractedTextFile || meta.title)) {
			if (meta.extractedTextFile) {
				const abs = path.isAbsolute(meta.extractedTextFile)
					? meta.extractedTextFile
					: path.join(UPLOADS_DIR, meta.extractedTextFile);
				if (fs.existsSync(abs)) {
					reconstructed = fs.readFileSync(abs, 'utf8');
				}
			}
			if (!reconstructed && meta.title) {
				const t = findUploadedTemplate(meta.title);
				reconstructed = getUploadedTemplateContent(t);
			}
		}
		if (!reconstructed) {
			const t = findUploadedTemplate(doc.policyName);
			reconstructed = getUploadedTemplateContent(t);
		}
		if (reconstructed && reconstructed.trim().length > 0) {
			return substitutePlaceholders(reconstructed, doc.variables || {}, doc.policyName);
		}
	} catch (e) {
		console.warn('Failed to reconstruct content for doc:', doc?.id, e?.message || e);
	}
	return '';
}

// Helper: pick the fullest available content between stored and reconstructed
function getEffectiveContent(doc) {
	const base = String(doc?.content || '').trim();
	const rebuilt = reconstructContentForDoc(doc);
	const baseLower = base.toLowerCase();
	// If no base, use rebuilt
	if (!base) return rebuilt || '';
	// If rebuilt is empty, keep base
	if (!rebuilt) return base;
	// If base contains placeholder marker or is obviously short, prefer rebuilt
	if (baseLower.includes('template not found') || base.length < 500 || base.split(/\s+/).length < 80) return rebuilt;
	// If rebuilt is significantly longer (>20%), prefer rebuilt
	if (rebuilt.length > base.length * 1.2) return rebuilt;
	return base;
}

// POST /documents/render - render a document from template and variables, store version
router.post('/render', (req, res) => {
	const { template_id, variables } = req.body || {};
	if (!template_id) return res.status(400).json({ success: false, message: 'template_id required' });

	// Create a simple rendered content using variables
	const createdAt = new Date().toISOString();
	const document_version_id = `dv_${Date.now()}`;
	const content = `# ${template_id}\n\n${Object.entries(variables || {}).map(([k,v]) => `**${k}:** ${v}`).join('\n')}`;
	const newDoc = {
		id: (documents.length + 1).toString(),
		document_version_id,
		template: template_id,
		name: template_id.replace(/_/g, ' '),
		variables: variables || {},
		content,
		mime: 'text/markdown',
		createdAt,
		size: Buffer.from(content || '').length
	};

	documents.unshift(newDoc);
	persistDocs();

	return res.status(201).json({ success: true, data: newDoc, document_version_id: newDoc.document_version_id });
});

// GET /documents/history - list generated documents
router.get('/history', (req, res) => {
	res.json({ success: true, data: documents });
});

// Maintenance: purge stale placeholder documents that contain 'Template not found'
// To enable, set ALLOW_MAINTENANCE=1 in environment. Otherwise returns 404.
router.post('/maintenance/purge-stale', (req, res) => {
	if (process.env.ALLOW_MAINTENANCE !== '1') {
		return res.status(404).json({ success: false, message: 'Not found' });
	}
	const before = documents.length;
	const kept = [];
	const removed = [];
	for (const d of documents) {
		if (typeof d.content === 'string' && d.content.toLowerCase().includes('template not found')) {
			removed.push(d.id);
		} else {
			kept.push(d);
		}
	}
	documents = kept;
	persistDocs();
	return res.json({ success: true, removedCount: removed.length, removedIds: removed, remaining: documents.length, before });
});

// GET /documents/:id/preview - return rendered content
router.get('/:id/preview', (req, res) => {
	const id = req.params.id;
	const found = documents.find(d => d.document_version_id === id || d.id === id);
	if (!found) return res.status(404).json({ success: false, message: 'Document not found' });
	return res.json({ success: true, data: { id: found.id, document_version_id: found.document_version_id, content: found.content, template: found.template, variables: found.variables } });
});

// Comprehensive Policy templates content
const policyTemplates = {
	pol_001: (vars) => `
# Information Security Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}
**Version:** 1.0

## 1. Purpose
This Information Security Policy establishes the framework for protecting ${vars.orgName || 'the organization'}'s information assets. It defines management direction and support for information security in accordance with ISO/IEC 27001:2022 requirements.

## 2. Scope
This policy applies to:
- All employees, contractors, consultants, and third parties
- All information systems, networks, and IT infrastructure
- Physical and digital information assets
- All locations where ${vars.orgName || 'the organization'} operates

## 3. Policy Statement
${vars.orgName || 'The organization'} is committed to:
- Protecting the confidentiality, integrity, and availability of information
- Complying with legal, regulatory, and contractual requirements
- Continually improving the Information Security Management System (ISMS)
- Preventing unauthorized access, disclosure, modification, or destruction of information
- Maintaining business continuity and minimizing the impact of security incidents

## 4. Information Security Objectives
- Maintain 99.9% system availability
- Achieve zero critical security incidents
- Ensure 100% compliance with applicable regulations
- Complete annual security awareness training for all staff
- Conduct regular security assessments and audits

## 5. Roles and Responsibilities
**Management:** Provide resources and support for information security
**Data Protection Officer:** Oversee ISMS implementation and compliance
**IT Team:** Implement and maintain security controls
**All Staff:** Comply with security policies and report incidents

## 6. Risk Management
${vars.orgName || 'The organization'} conducts regular risk assessments to identify, analyze, and treat information security risks. Risk treatment options include risk acceptance, mitigation, transfer, or avoidance.

## 7. Compliance and Review
This policy will be reviewed annually and updated as necessary to reflect changes in:
- Business requirements
- Legal and regulatory obligations
- Security threats and vulnerabilities
- Organizational structure or operations

## 8. Enforcement
Violations of this policy may result in disciplinary action, up to and including termination of employment or contract.

**Approved by:** Executive Management
**Next Review Date:** ${new Date(new Date(vars.effectiveDate || Date.now()).setFullYear(new Date(vars.effectiveDate || Date.now()).getFullYear() + 1)).toISOString().split('T')[0]}
	`.trim(),

	pol_002: (vars) => `
# ISMS Scope Document

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. ISMS Scope Definition
The scope of ${vars.orgName || 'the organization'}'s Information Security Management System (ISMS) includes all information systems, processes, and assets that support our core business operations.

## 2. Included in Scope
- IT infrastructure and networks
- Business applications and databases
- Cloud services and hosted platforms
- Physical security of offices and data centers
- Information security processes and procedures
- All employees and contractors

## 3. Exclusions
Items explicitly excluded from the ISMS scope:
- Legacy systems scheduled for decommissioning
- Third-party managed services with separate security frameworks

## 4. Physical Locations
${vars.address || 'Primary business locations'}

## 5. Interfaces and Dependencies
External parties and interfaces:
- Cloud service providers
- IT support vendors
- Business partners
- Customers and clients

## 6. Internal and External Issues
**Internal Context:** Organizational structure, culture, policies, objectives, and capabilities
**External Context:** Legal, regulatory, competitive, market, cultural, social, and economic environments
	`.trim(),

	pol_003: (vars) => `
# Statement of Applicability (SoA)

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## Purpose
This Statement of Applicability (SoA) documents the information security controls selected for implementation in ${vars.orgName || 'the organization'}'s ISMS, based on ISO/IEC 27001:2022 Annex A.

## Control Selection Methodology
Controls were selected based on:
- Risk assessment results
- Legal and regulatory requirements
- Contractual obligations
- Business requirements

## Annex A Controls Summary
**Total Controls:** 93
**Implemented:** To be determined through risk assessment
**Planned:** To be determined
**Not Applicable:** To be determined

## Control Domains
1. Organizational Controls (A.5)
2. People Controls (A.6)
3. Physical Controls (A.7)
4. Technological Controls (A.8)

## Justification
Each control's applicability status is justified based on risk assessment outcomes and organizational context.
	`.trim(),

	pol_004: (vars) => `
# Acceptable Usage Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. Purpose
Define acceptable and unacceptable use of ${vars.orgName || 'the organization'}'s IT resources and information systems.

## 2. Scope
All users of organizational IT resources including employees, contractors, consultants, and temporary staff.

## 3. Acceptable Use
Users are authorized to use IT resources for:
- Legitimate business purposes
- Professional development activities approved by management
- Reasonable personal use that does not interfere with work duties

## 4. Unacceptable Use
Prohibited activities include:
- Unauthorized access to systems or data
- Installation of unauthorized software
- Sharing passwords or access credentials
- Downloading or distributing inappropriate content
- Using systems for illegal activities
- Circumventing security controls
- Excessive personal use affecting productivity

## 5. Email and Internet Use
- Email is for business communication
- Internet use should be primarily business-related
- No accessing illegal, offensive, or inappropriate websites
- No sending mass unsolicited emails (spam)

## 6. Software and Licensing
- Only approved software may be installed
- All software must be properly licensed
- No pirated or unlicensed software

## 7. Data Protection
- Handle sensitive data in accordance with data classification policy
- Encrypt sensitive data when transmitting or storing
- Report data breaches immediately

## 8. Monitoring
${vars.orgName || 'The organization'} reserves the right to monitor system usage to ensure compliance with this policy.

## 9. Violations
Non-compliance may result in disciplinary action, up to and including termination.
	`.trim(),

	pol_005: (vars) => `
# Human Resource Security Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. Purpose
Ensure that employees and contractors understand their information security responsibilities before, during, and after their employment or engagement.

## 2. Pre-Employment
- Background verification for all new hires
- Security screening appropriate to role sensitivity
- Non-disclosure agreements (NDAs)
- Review and acknowledgment of security policies

## 3. During Employment
- Regular security awareness training
- Defined roles and responsibilities
- Access controls based on job requirements
- Performance reviews include security compliance
- Disciplinary process for security violations

## 4. Termination or Change
- Timely removal of access rights
- Return of organizational assets
- Reminder of ongoing confidentiality obligations
- Exit interviews including security topics
- Access review for role changes

## 5. Security Awareness and Training
- Mandatory annual security training for all staff
- Role-specific training for IT and security personnel
- Ongoing awareness campaigns
- Testing and evaluation of training effectiveness

## 6. Remote Work Security
- Secure remote access methods
- Device security requirements
- Home office security guidelines
- Data protection when working remotely
	`.trim(),

	pol_013: (vars) => `
# Information Security Incident Management Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. Purpose
Establish a consistent and effective approach to managing information security incidents.

## 2. Scope
All information security events and incidents affecting ${vars.orgName || 'the organization'}'s information assets.

## 3. Incident Definition
An information security incident is any event that could:
- Compromise confidentiality, integrity, or availability of information
- Result in unauthorized access or disclosure
- Cause system outages or degradation
- Violate security policies or laws

## 4. Incident Response Process

### 4.1 Detection and Reporting
- All staff must report suspected security incidents immediately
- Report to: Security Team / ${vars.dpoEmail || 'security@organization.com'}
- 24/7 incident reporting hotline available

### 4.2 Assessment and Classification
Incident severity levels:
- **Critical:** Severe impact on operations or data breach
- **High:** Significant impact, sensitive data at risk
- **Medium:** Limited impact, contained incident
- **Low:** Minimal impact, potential security issue

### 4.3 Containment
- Isolate affected systems
- Prevent further damage or data loss
- Preserve evidence for investigation

### 4.4 Eradication and Recovery
- Remove root cause of incident
- Restore systems to normal operations
- Verify systems are functioning correctly
- Implement additional controls if needed

### 4.5 Post-Incident Review
- Document lessons learned
- Update incident response procedures
- Implement preventive measures
- Report to management

## 5. Incident Response Team
- Incident Response Manager
- IT Security Team
- System Administrators
- Legal and Compliance
- Public Relations (if needed)

## 6. Communication
- Internal: Inform affected parties and management
- External: Notify customers, partners, regulators as required
- Media: Coordinate through Public Relations

## 7. Documentation
All incidents must be documented in the Incident Log including:
- Date and time of detection
- Description of incident
- Actions taken
- Personnel involved
- Resolution and closure
	`.trim(),

	pol_016: (vars) => `
# Backup and Recovery Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. Purpose
Ensure the availability and recoverability of critical data and systems through regular backups.

## 2. Scope
All critical business data, systems, and applications operated by ${vars.orgName || 'the organization'}.

## 3. Backup Requirements

### 3.1 Backup Frequency
- **Critical Systems:** Daily full backups, hourly incremental
- **Business Systems:** Daily incremental, weekly full
- **User Data:** Daily backups
- **Configuration Data:** After any change

### 3.2 Backup Retention
- Daily backups: Retained for 30 days
- Weekly backups: Retained for 90 days
- Monthly backups: Retained for 1 year
- Yearly backups: Retained for 7 years (or as required by law)

## 4. Backup Storage
- **Onsite:** Fast recovery from local storage
- **Offsite:** Disaster recovery from remote location
- **Cloud:** Additional redundancy in cloud storage
- Backups must be encrypted in transit and at rest

## 5. Backup Testing
- Monthly restoration tests
- Quarterly full disaster recovery drills
- Annual comprehensive testing of all systems
- Document all test results

## 6. Recovery Objectives
- **RTO (Recovery Time Objective):** 
  - Critical systems: 4 hours
  - Business systems: 24 hours
- **RPO (Recovery Point Objective):**
  - Critical systems: 1 hour
  - Business systems: 24 hours

## 7. Backup Monitoring
- Automated backup monitoring and alerting
- Daily verification of backup completion
- Regular review of backup logs
- Capacity planning and storage management

## 8. Responsibilities
- **IT Team:** Execute and monitor backups
- **System Owners:** Identify critical data
- **Management:** Approve backup strategy and budget
- **DPO:** Ensure compliance with data protection regulations

## 9. Disaster Recovery
This policy supports the organization's Business Continuity and Disaster Recovery Plan.
	`.trim(),

	pol_022: (vars) => `
# Password Management Policy

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}

## 1. Purpose
Establish standards for creating, protecting, and managing passwords to prevent unauthorized access.

## 2. Scope
All users and systems requiring password authentication.

## 3. Password Requirements

### 3.1 Password Complexity
Passwords must be:
- Minimum 12 characters in length
- Include uppercase and lowercase letters
- Include at least one number
- Include at least one special character (!@#$%^&*)
- Not contain username or organization name
- Not be a dictionary word or common pattern

### 3.2 Password Expiration
- User passwords: Change every 90 days
- Administrator passwords: Change every 60 days
- Service account passwords: Change annually or after access
- System passwords: Change after any suspected compromise

## 4. Password Protection
Users must:
- Never share passwords with anyone
- Never write passwords down in unsecured locations
- Never send passwords via email or messaging
- Never use the same password across multiple systems
- Never store passwords in browsers without encryption
- Use password managers for complex passwords

## 5. Multi-Factor Authentication (MFA)
MFA is required for:
- All remote access (VPN, cloud services)
- Administrative accounts
- Access to sensitive systems
- Email and collaboration platforms

## 6. Account Lockout
- Accounts lock after 5 failed login attempts
- Lockout duration: 30 minutes
- Administrators can unlock accounts after verification

## 7. Password Reset Process
- Users must verify identity before password reset
- Temporary passwords must be changed on first login
- Password history: Cannot reuse last 12 passwords

## 8. Service Account Passwords
- Stored in secured password vault
- Access restricted to authorized personnel
- Rotated regularly
- Documented with purpose and owner

## 9. Enforcement
Systems must enforce password complexity and expiration requirements through technical controls.
	`.trim(),

	// Default template for any policy not explicitly defined
	default: (vars, policyName) => `
# ${policyName || 'Security Policy'}

**Organization:** ${vars.orgName || 'Your Organization'}
**Effective Date:** ${vars.effectiveDate || new Date().toISOString().split('T')[0]}
**Document Owner:** ${vars.dpo || 'Data Protection Officer'}
**Version:** 1.0

## 1. Purpose
This policy establishes requirements for ${policyName || 'information security'} at ${vars.orgName || 'the organization'}.

## 2. Scope
This policy applies to all employees, contractors, systems, and information assets of ${vars.orgName || 'the organization'}.

## 3. Policy Statement
${vars.orgName || 'The organization'} is committed to maintaining appropriate security controls to protect information assets and ensure compliance with applicable regulations.

## 4. Requirements
- Comply with all organizational security policies
- Report security incidents immediately
- Participate in required security training
- Protect confidential and sensitive information
- Follow secure practices in all activities

## 5. Roles and Responsibilities
**Management:** Provide support and resources
**Security Team:** Implement and monitor controls
**All Staff:** Follow security requirements
**${vars.dpo || 'DPO'}:** Oversee compliance

## 6. Compliance
This policy is mandatory for all personnel and will be reviewed annually.

## 7. Enforcement
Violations may result in disciplinary action up to and including termination.

**Approved by:** Executive Management
**Contact:** ${vars.dpoEmail || 'security@organization.com'}
	`.trim()
};

// Generate documents
router.post('/generate', authenticate, async (req, res) => {
	try {
		const { policies, variables, format } = req.body;
		const userId = req.user?.id || 'system';
		const tenantId = req.user?.tenantId || req.organization?.id || 'default';

		if (!policies || !Array.isArray(policies) || policies.length === 0) {
			return res.status(400).json({ message: 'No policies specified' });
		}

		const generatedDocuments = [];

		for (let i = 0; i < policies.length; i++) {
			const policy = policies[i];
			// Add tiny delay to ensure unique timestamps
			if (i > 0) await new Promise(resolve => setTimeout(resolve, 10));
			const templateKey = policy.id || policy.template || 'pol_001';
			let content;
			
			// First, try to find uploaded template
			const uploadedTemplate = findUploadedTemplate(policy.name);
			
			let templateSource = 'default';
			if (uploadedTemplate) {
				console.log(`Using uploaded template for: ${policy.name}`);
				// Use uploaded template content and substitute variables
				content = getUploadedTemplateContent(uploadedTemplate);
				if (!content || content.trim().length === 0) {
					// Try async extraction (docx/pdf)
					content = await getUploadedTemplateContentAsync(uploadedTemplate);
					if (!content || content.trim().length === 0) {
						console.warn('Uploaded template has no content, will fall back:', uploadedTemplate.title);
					}
				} else {
					// Replace placeholders with actual values
					const org = variables.orgName || 'Your Organization';
					const dpo = variables.dpo || 'Data Protection Officer';
					const eff = variables.effectiveDate || new Date().toISOString().split('T')[0];
					content = content
						.replace(/\(Company\s*Name\)|\(Company\)/gi, org)
						.replace(/\[Organization\s*Name\]/gi, org)
						.replace(/\[DPO\s*Name\]/gi, dpo)
						.replace(/\[Effective\s*Date\]/gi, eff)
						.replace(/\{\{\s*organization\s*\}\}/gi, org)
						.replace(/\{\{\s*dpo\s*\}\}/gi, dpo)
						.replace(/\{\{\s*effectiveDate\s*\}\}/gi, eff);

					// Add header with organization details
					const header = `
# ${policy.name}

**Organization:** ${org}
**Effective Date:** ${eff}
**Document Owner:** ${dpo}
**Version:** v1.0

---

`;
					content = header + content;
					templateSource = 'uploaded';
				}
			}

			if (!content || content.trim().length === 0) {
				if (policyTemplates[templateKey]) {
					console.log(`Using hardcoded template for: ${policy.name}`);
					content = policyTemplates[templateKey](variables || {});
					templateSource = 'hardcoded';
				} else {
					console.log(`Using default template for: ${policy.name}`);
					content = policyTemplates.default(variables || {}, policy.name);
					templateSource = 'default';
				}
			}
			else if (policyTemplates[templateKey]) {
				// Use hardcoded template if available
				console.log(`Using hardcoded template for: ${policy.name}`);
				content = policyTemplates[templateKey](variables || {});
				templateSource = 'hardcoded';
			} else {
				// Use default template with policy name
				console.log(`Using default template for: ${policy.name}`);
				content = policyTemplates.default(variables || {}, policy.name);
				templateSource = 'default';
			}

			const docRecord = {
				id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
				orgId: tenantId,
				policyId: policy.id,
				policyName: policy.name || 'Untitled Policy',
				variables: variables || {},
				content,
				format: format || 'pdf',
				version: 'v1.0',
				status: 'generated',
				createdBy: userId,
				createdAt: new Date().toISOString(),
				templateSource,
				uploadedTemplateMeta: uploadedTemplate ? {
					title: uploadedTemplate.title || null,
					extractedTextFile: uploadedTemplate.extractedTextFile || null,
					sourceFile: uploadedTemplate.sourceFile || null
				} : null
			};

			documents.unshift(docRecord);

			generatedDocuments.push({
				id: docRecord.id,
				name: docRecord.policyName,
				format: docRecord.format,
				downloadUrl: `/v1/documents/download/${docRecord.id}`
			});
		}

		persistDocs();

		res.json({
			message: 'Documents generated successfully',
			documents: generatedDocuments
		});

	} catch (error) {
		console.error('Generation error:', error);
		res.status(500).json({ message: error.message });
	}
});

// Download document
router.get('/download/:id', async (req, res) => {
	try {
		const doc = documents.find(d => d.id === req.params.id);

		if (!doc) {
			return res.status(404).json({ message: 'Document not found' });
		}

		// Allow query override: /download/:id?format=pdf|docx
		const requested = String(req.query.format || '').toLowerCase();
		const format = (requested === 'pdf' || requested === 'docx')
			? requested
			: (doc.format || 'pdf').toLowerCase();

		// ============================================================================
		// PRIORITY 1: If we have an original uploaded DOCX file, use it as template
		// ============================================================================
		if (doc.uploadedTemplateMeta && doc.uploadedTemplateMeta.sourceFile) {
			const sourceFile = doc.uploadedTemplateMeta.sourceFile;
			const sourcePath = path.isAbsolute(sourceFile)
				? sourceFile
				: path.join(UPLOADS_DIR, sourceFile);

			if (fs.existsSync(sourcePath)) {
				const ext = path.extname(sourcePath).toLowerCase();
				
				// If we have a DOCX source, serve it directly when docx format is requested
				if (ext === '.docx' && format === 'docx') {
					console.log(`[DOCX Download] Streaming original DOCX file: ${sourcePath}`);
					try {
						const stat = fs.statSync(sourcePath);
						res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
						res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.policyName)}.docx"`);
						res.setHeader('Content-Length', stat.size);
						res.setHeader('X-Content-Type-Options', 'nosniff');
						res.setHeader('Cache-Control', 'no-transform');
						const stream = fs.createReadStream(sourcePath);
						stream.on('error', (e) => {
							console.error('[DOCX Download] Stream error:', e?.message || e);
							if (!res.headersSent) res.status(500).end('Failed to stream file');
						});
						stream.pipe(res);
						return;
					} catch (e) {
						console.error('[DOCX Download] Failed to stream original file, falling back:', e?.message || e);
						// fall through to generation fallback below
					}
				}
			}
		}

		// ============================================================================
		// FALLBACK: Generate PDF/DOCX from content
		// ============================================================================

		// Safety net: If content is missing or empty, try to reconstruct from uploaded template metadata
		if (!doc.content || String(doc.content).trim().length === 0) {
			let reconstructed = '';
			if (doc.uploadedTemplateMeta && (doc.uploadedTemplateMeta.extractedTextFile || doc.uploadedTemplateMeta.title)) {
				// Try to read extractedTextFile first
				if (doc.uploadedTemplateMeta.extractedTextFile) {
					const p = path.isAbsolute(doc.uploadedTemplateMeta.extractedTextFile)
						? doc.uploadedTemplateMeta.extractedTextFile
						: path.join(UPLOADS_DIR, doc.uploadedTemplateMeta.extractedTextFile);
					if (fs.existsSync(p)) {
						reconstructed = fs.readFileSync(p, 'utf8');
					}
				}
				// If still empty, try finding uploaded template by title
				if (!reconstructed && doc.uploadedTemplateMeta.title) {
					const t = findUploadedTemplate(doc.uploadedTemplateMeta.title);
					reconstructed = getUploadedTemplateContent(t);
				}
			}
			if (reconstructed && reconstructed.trim().length > 0) {
				const org = doc.variables?.orgName || 'Your Organization';
				const dpo = doc.variables?.dpo || 'Data Protection Officer';
				const eff = doc.variables?.effectiveDate || new Date().toISOString().split('T')[0];
				let rebuilt = reconstructed
					.replace(/\(Company\s*Name\)|\(Company\)/gi, org)
					.replace(/\[Organization\s*Name\]/gi, org)
					.replace(/\[DPO\s*Name\]/gi, dpo)
					.replace(/\[Effective\s*Date\]/gi, eff)
					.replace(/\{\{\s*organization\s*\}\}/gi, org)
					.replace(/\{\{\s*dpo\s*\}\}/gi, dpo)
					.replace(/\{\{\s*effectiveDate\s*\}\}/gi, eff);
				const header = `
# ${doc.policyName}

**Organization:** ${org}
**Effective Date:** ${eff}
**Document Owner:** ${dpo}
**Version:** v1.0

---

`;
				doc.content = header + rebuilt;
			}
		}

		if (format === 'pdf') {
			// Generate PDF with proper formatting
			const pdfDoc = new PDFDocument({ 
				margin: 50,
				bufferPages: true,
				autoFirstPage: true,
				size: 'A4',
				info: {
					Title: doc.policyName,
					Author: doc.variables?.orgName || 'ISO27001 Generator'
				}
			});
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.policyName)}.pdf"`);

			pdfDoc.pipe(res);
			
			// Title
			pdfDoc.fontSize(20).font('Helvetica-Bold').fillColor('#000000').text(doc.policyName, { 
				align: 'center',
				underline: false
			});
			pdfDoc.moveDown(1.5);

			// Render content with auto-pagination and simple markdown-like styling
			const effectiveContent = getEffectiveContent(doc);
			console.log(`[PDF Download] Doc ID: ${doc.id}, Content length: ${effectiveContent ? effectiveContent.length : 0} chars`);
			
			const content = effectiveContent || '';
			if (!content || content.trim().length === 0) {
				pdfDoc.fontSize(12).font('Helvetica').fillColor('#666666').text(
					'No content available for this document. Please regenerate the policy.',
					{ align: 'center' }
				);
				pdfDoc.end();
				return;
			}
			
			const paragraphs = content.split(/\n\n+/); // split on blank lines
			const textWidth = () => pdfDoc.page.width - pdfDoc.page.margins.left - pdfDoc.page.margins.right;

			for (let raw of paragraphs) {
				const p = raw.trim();
				if (!p) { pdfDoc.moveDown(0.5); continue; }

				if (p.startsWith('# ')) {
					pdfDoc.fontSize(16).font('Helvetica-Bold').fillColor('#000').text(p.substring(2), { width: textWidth() });
					pdfDoc.moveDown(0.3);
					continue;
				}
				if (p.startsWith('## ')) {
					pdfDoc.fontSize(14).font('Helvetica-Bold').fillColor('#000').text(p.substring(3), { width: textWidth() });
					pdfDoc.moveDown(0.25);
					continue;
				}
				if (p.startsWith('### ')) {
					pdfDoc.fontSize(13).font('Helvetica-Bold').fillColor('#000').text(p.substring(4), { width: textWidth() });
					pdfDoc.moveDown(0.2);
					continue;
				}

				// Lists: handle each line within the paragraph
				if (/^(?:-\s|\d+\.)/m.test(p)) {
					const items = p.split(/\n+/);
					for (const item of items) {
						const t = item.trim();
						if (!t) continue;
						if (t.startsWith('- ')) {
							pdfDoc.fontSize(12).font('Helvetica').text('• ' + t.substring(2), { width: textWidth() - 20, indent: 20 });
						} else if (/^\d+\./.test(t)) {
							pdfDoc.fontSize(12).font('Helvetica').text(t, { width: textWidth() - 20, indent: 20 });
						} else {
							pdfDoc.fontSize(12).font('Helvetica').text(t, { width: textWidth() });
						}
					}
					pdfDoc.moveDown(0.2);
					continue;
				}

				// Bold-only paragraphs like **Key:** Value
				if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
					pdfDoc.fontSize(12).font('Helvetica-Bold').text(p.replace(/\*\*/g, ''), { width: textWidth() });
					pdfDoc.moveDown(0.2);
					continue;
				}

				// Normal paragraph
				pdfDoc.fontSize(12).font('Helvetica').fillColor('#000').text(p, { width: textWidth() });
				pdfDoc.moveDown(0.2);
			}
			
			// Add footer with page numbers to all pages
			const range = pdfDoc.bufferedPageRange();
			for (let i = 0; i < range.count; i++) {
				pdfDoc.switchToPage(i);
				pdfDoc.fontSize(9).font('Helvetica').fillColor('#666666').text(
					`Page ${i + 1} of ${range.count} | ${doc.policyName}`,
					50,
					pdfDoc.page.height - 30,
					{ align: 'center', width: pdfDoc.page.width - 100 }
				);
			}
			
			pdfDoc.end();

		} else if (format === 'docx') {
			// Generate DOCX with proper formatting
			const children = [];
			const effectiveContent = getEffectiveContent(doc);
			console.log(`[DOCX Download] Doc ID: ${doc.id}, Content length: ${effectiveContent ? effectiveContent.length : 0} chars`);
			
			if (!effectiveContent || effectiveContent.trim().length === 0) {
				children.push(new Paragraph({
					children: [new TextRun({ 
						text: 'No content available for this document. Please regenerate the policy.',
						size: 24,
						color: '666666'
					})],
					alignment: 'center'
				}));
			} else {
				// Title
				children.push(new Paragraph({
					children: [new TextRun({ text: doc.policyName, bold: true, size: 48 })],
					alignment: 'center',
					spacing: { after: 400 }
				}));
				
				// Parse and format content
				const lines = effectiveContent.split('\n');
				for (const line of lines) {
					const trimmed = line.trim();
					
					if (trimmed.startsWith('# ')) {
						// Main heading
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed.substring(2), bold: true, size: 32 })],
							spacing: { before: 240, after: 120 }
						}));
					} else if (trimmed.startsWith('## ')) {
						// Subheading
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed.substring(3), bold: true, size: 28 })],
							spacing: { before: 200, after: 100 }
						}));
					} else if (trimmed.startsWith('### ')) {
						// Sub-subheading
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed.substring(4), bold: true, size: 24 })],
							spacing: { before: 160, after: 80 }
						}));
					} else if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
						// Bold text
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed.replace(/\*\*/g, ''), bold: true, size: 22 })],
							spacing: { after: 100 }
						}));
					} else if (trimmed.startsWith('- ')) {
						// Bullet list item (unordered)
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed.substring(2), size: 22 })],
							numbering: { reference: 'bullet-list', level: 0 },
							spacing: { after: 60 }
						}));
					} else if (trimmed.match(/^\d+\./)) {
						// Numbered list item
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed, size: 22 })],
							numbering: { reference: 'numbered-list', level: 0 },
							spacing: { after: 60 }
						}));
					} else if (trimmed.length > 0) {
						// Normal paragraph
						children.push(new Paragraph({
							children: [new TextRun({ text: trimmed, size: 22 })],
							spacing: { after: 120 }
						}));
					} else {
						// Empty line
						children.push(new Paragraph({ text: '' }));
					}
				}
			}
			
			// Define Numbering for bullets and numbered lists
			const docx = new Document({
				numbering: {
					config: [
						{
							reference: 'numbered-list',
							levels: [
								{
									level: 0,
									format: LevelFormat.DECIMAL,
									text: '%1.',
									alignment: AlignmentType.START
								}
							]
						},
						{
							reference: 'bullet-list',
							levels: [
								{
									level: 0,
									format: LevelFormat.BULLET,
									text: '•',
									alignment: AlignmentType.START
								}
							]
						}
					]
				},
				sections: [{
					properties: {},
					children: children
				}]
			});

			const buffer = await Packer.toBuffer(docx);
			const safeName = encodeURIComponent(doc.policyName);
			res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
			res.setHeader('Content-Disposition', `attachment; filename="${safeName}.docx"`);
			res.setHeader('Content-Length', buffer.length);
			res.setHeader('X-Content-Type-Options', 'nosniff');
			res.setHeader('Cache-Control', 'no-transform');
			res.end(buffer);

		} else if (format === 'zip') {
			// Generate ZIP with all documents for this org
			const archive = archiver('zip');
			res.setHeader('Content-Type', 'application/zip');
			res.setHeader('Content-Disposition', 'attachment; filename="policies.zip"');

			archive.pipe(res);

			// Add files to archive
			const orgDocs = documents.filter(d => d.orgId === doc.orgId);
			for (const d of orgDocs) {
				let content = d.content;
				if (!content || String(content).trim().length === 0) {
					content = reconstructContentForDoc(d);
				}
				if (!content) content = `${d.policyName}\n(Empty content)`;
				archive.append(content, { name: `${d.policyName}.txt` });
			}

			archive.finalize();
		}

	} catch (error) {
		console.error('Download error:', error);
		res.status(500).json({ message: error.message });
	}
});

module.exports = router;
