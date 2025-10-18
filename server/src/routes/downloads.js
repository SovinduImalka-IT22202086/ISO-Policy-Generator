const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// In-memory document versions for dev/testing
const documentVersions = new Map();

// Seed a couple of documents
documentVersions.set('doc-1', {
	id: 'doc-1',
	name: 'Information Security Policy',
	template: 'information_security_policy',
	createdAt: new Date().toISOString(),
	size: 245000,
	mime: 'application/pdf'
});
documentVersions.set('doc-2', {
	id: 'doc-2',
	name: 'Backup and Recovery Policy',
	template: 'backup_and_recovery',
	createdAt: new Date().toISOString(),
	size: 189000,
	mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
});

// GET /v1/downloads - list available documents
router.get('/', (req, res) => {
	const list = Array.from(documentVersions.values()).map(d => ({ id: d.id, name: d.name, createdAt: d.createdAt, size: d.size, mime: d.mime }));
	return res.json({ success: true, data: list });
});

// POST /v1/downloads - download a document (expects document_version_id and format)
router.post('/', (req, res) => {
	const { document_version_id: id, format } = req.body || {};
	if (!id) return res.status(400).json({ message: 'document_version_id is required' });

	const found = documentVersions.get(String(id));
	if (!found) return res.status(404).json({ message: 'Document not found' });

	// For dev, return a small PDF/text blob
	const content = `This is a generated document: ${found.name}\nGenerated at ${new Date().toISOString()}`;
	const buffer = Buffer.from(content, 'utf8');
	const mime = format === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf';
	res.setHeader('Content-Type', mime);
	res.setHeader('Content-Disposition', `attachment; filename="${found.name.replace(/[^a-z0-9\.\-\_]/gi, '_')}.${format || 'pdf'}"`);
	return res.send(buffer);
});

// GET /v1/downloads/history - return download/document history
router.get('/history', (req, res) => {
	const list = Array.from(documentVersions.values()).map(d => ({ id: d.id, name: d.name, createdAt: d.createdAt, size: d.size, mime: d.mime }));
	return res.json({ success: true, data: list });
});

// GET /v1/downloads/:id/preview - return a preview text
router.get('/:id/preview', (req, res) => {
	const id = req.params.id;
	const found = documentVersions.get(String(id));
	if (!found) return res.status(404).json({ message: 'Document not found' });
	const preview = `# ${found.name}\n\nThis is a preview of the document. Replace with real preview content in production.`;
	return res.json({ success: true, data: { preview } });
});

module.exports = router;
