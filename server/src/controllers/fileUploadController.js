const fs = require('fs');
const path = require('path');
const { recordAudit } = require('../utils/audit');

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

// Ensure directories exist
function ensureDirs() {
	try { 
		fs.mkdirSync(DATA_DIR, { recursive: true }); 
		fs.mkdirSync(UPLOADS_DIR, { recursive: true });
	} catch (e) { }
}

function readTemplates() {
	try {
		if (!fs.existsSync(TPL_FILE)) return [];
		const raw = fs.readFileSync(TPL_FILE, 'utf8') || '[]';
		const arr = JSON.parse(raw || '[]');
		return Array.isArray(arr) ? arr : [];
	} catch (err) {
		console.error('Failed to read templates file', err.message);
		return [];
	}
}

function writeTemplates(arr) {
	try {
		fs.writeFileSync(TPL_FILE, JSON.stringify(arr, null, 2), 'utf8');
		return true;
	} catch (err) {
		console.error('Failed to write templates file', err.message);
		return false;
	}
}

/**
 * Extract text from DOCX file (base64 encoded)
 */
async function extractTextFromDocx(base64Content) {
	try {
		const mammoth = require('mammoth');
		const buffer = Buffer.from(base64Content, 'base64');
		const result = await mammoth.extractRawText({ buffer });
		return result.value;
	} catch (err) {
		console.error('Failed to extract text from DOCX:', err.message);
		return null;
	}
}

/**
 * Extract text from PDF file (base64 encoded)
 */
async function extractTextFromPdf(base64Content) {
	try {
		const pdfParse = require('pdf-parse');
		const buffer = Buffer.from(base64Content, 'base64');
		const data = await pdfParse(buffer);
		return data.text;
	} catch (err) {
		console.error('Failed to extract text from PDF:', err.message);
		return null;
	}
}

/**
 * Extract text from Excel file (.xlsx or .xls) given base64 content
 * Strategy: iterate sheets and convert each to CSV-like text with sheet headers
 */
async function extractTextFromExcel(base64Content) {
	try {
		const XLSX = require('xlsx');
		const buffer = Buffer.from(base64Content, 'base64');
		const wb = XLSX.read(buffer, { type: 'buffer' });
		const parts = [];
		wb.SheetNames.forEach((name, idx) => {
			const ws = wb.Sheets[name];
			if (!ws) return;
			// Prefer TSV to be a bit more readable than CSV when pasted in textarea
			const tsv = XLSX.utils.sheet_to_csv(ws, { FS: '\t' });
			parts.push(`=== Sheet: ${name} (${idx + 1}/${wb.SheetNames.length}) ===\n${tsv}`);
		});
		return parts.join('\n\n');
	} catch (err) {
		console.error('Failed to extract text from Excel:', err.message);
		return null;
	}
}

/**
 * Upload template with file (supports .md, .txt, .docx, .pdf, .xlsx, .xls)
 * Extracts text from binary files and saves as .txt in uploads directory
 */
exports.uploadTemplate = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.requestedBy || 'system' };
	
	try {
		const payload = req.body || {};
		const { title, control, version, content, fileName, fileType } = payload;
		
		if (!fileName || !fileType) {
			return res.status(400).json({ 
				success: false, 
				message: 'fileName and fileType are required' 
			});
		}

		ensureDirs();
		
		console.log(`📝 Upload Request - File: ${fileName}, Type: ${fileType}`);
		console.log(`📂 UPLOADS_DIR: ${UPLOADS_DIR}`);
		
		let extractedText = content;
		let savedFileName = null;
		let savedOriginalFile = null;
		
		const baseFileName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
		const timestamp = Date.now();
		
		// Save all uploaded files to uploads directory
		if (['.docx', '.pdf', '.xlsx', '.xls'].includes(fileType)) {
			// For binary files, save the original file
			savedOriginalFile = `${baseFileName}_${timestamp}${fileType}`;
			const originalFilePath = path.join(UPLOADS_DIR, savedOriginalFile);
			
			console.log(`💾 Attempting to save binary file to: ${originalFilePath}`);
			
			try {
				// Save original binary file
				const buffer = Buffer.from(content, 'base64');
				console.log(`   Buffer size: ${buffer.length} bytes`);
				fs.writeFileSync(originalFilePath, buffer);
				console.log(`✅ Saved original binary file to: ${originalFilePath}`);
			} catch (err) {
				console.error(`❌ Failed to save binary file: ${err.message}`);
				throw new Error(`Failed to save original file: ${err.message}`);
			}
		} else if (['.md', '.txt'].includes(fileType)) {
			// For text files, save them directly
			savedOriginalFile = `${baseFileName}_${timestamp}${fileType}`;
			const originalFilePath = path.join(UPLOADS_DIR, savedOriginalFile);
			
			console.log(`💾 Attempting to save text file to: ${originalFilePath}`);
			
			try {
				// Content is already text for .md and .txt
				fs.writeFileSync(originalFilePath, content, 'utf8');
				console.log(`✅ Saved original text file to: ${originalFilePath}`);
			} catch (err) {
				console.error(`❌ Failed to save text file: ${err.message}`);
				throw new Error(`Failed to save original file: ${err.message}`);
			}
		}
		
		// Extract text from binary files
		if (fileType === '.docx') {
			console.log('Extracting text from DOCX file...');
			extractedText = await extractTextFromDocx(content);
			
			if (!extractedText) {
				return res.status(500).json({ 
					success: false, 
					message: 'Failed to extract text from DOCX file. Please install mammoth package.' 
				});
			}
		} else if (fileType === '.pdf') {
			console.log('Extracting text from PDF file...');
			extractedText = await extractTextFromPdf(content);
			
			if (!extractedText) {
				return res.status(500).json({ 
					success: false, 
					message: 'Failed to extract text from PDF file. Please install pdf-parse package.' 
				});
			}
		} else if (fileType === '.xlsx' || fileType === '.xls') {
			console.log('Extracting text from Excel file...');
			extractedText = await extractTextFromExcel(content);

			if (!extractedText) {
				return res.status(500).json({ 
					success: false, 
					message: 'Failed to extract text from Excel file. Please install xlsx package.' 
				});
			}
		}
		
		// Save extracted text to uploads directory as .txt file
		if (extractedText) {
			const baseFileName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
			const timestamp = savedOriginalFile ? savedOriginalFile.match(/_(\d+)\./)?.[1] : Date.now();
			savedFileName = `${baseFileName}_${timestamp}.txt`;
			const filePath = path.join(UPLOADS_DIR, savedFileName);
			
			console.log(`💾 Attempting to save extracted text to: ${filePath}`);
			
			try {
				fs.writeFileSync(filePath, extractedText, 'utf8');
				console.log(`✅ Saved extracted text to: ${filePath}`);
			} catch (err) {
				console.error(`❌ Failed to save extracted text: ${err.message}`);
				throw new Error(`Failed to save extracted text: ${err.message}`);
			}
		}
		
		// Create template entry
		const templates = readTemplates();
		const id = title ? title.toLowerCase().replace(/[^a-z0-9]+/g,'_') : `tpl_${Date.now()}`;
		
		const tpl = { 
			id, 
			title: title || fileName,
			content: extractedText || content,
			control: control || 'A.0.0',
			version: version || 'v1.0',
			usage: 0,
			fileName: fileName,
			fileType: fileType,
			originalFile: savedOriginalFile, // Reference to original uploaded file
			extractedTextFile: savedFileName, // Reference to saved .txt file
			uploadedAt: new Date().toISOString()
		};
		
	templates.unshift(tpl);
	writeTemplates(templates);
	
	await recordAudit({ 
		actor, 
		action: 'template.upload', 
		entity: id, 
		status: 'success', 
		details: `Uploaded ${fileName} (${fileType})` 
	});
	
	// Return lightweight version without full content
	const tplLight = {
		id: tpl.id,
		title: tpl.title,
		control: tpl.control,
		version: tpl.version,
		usage: tpl.usage,
		fileName: tpl.fileName,
		fileType: tpl.fileType,
		originalFile: tpl.originalFile,
		extractedTextFile: tpl.extractedTextFile,
		uploadedAt: tpl.uploadedAt,
		contentPreview: tpl.content ? tpl.content.substring(0, 200) + '...' : ''
	};
	
	return res.status(201).json({ 
		success: true, 
		data: tplLight,
		message: savedOriginalFile && savedFileName
			? `Template uploaded successfully. Original file and extracted text saved.`
			: savedFileName 
				? `Template uploaded successfully. Text extracted and saved.`
				: `Template uploaded successfully.`
	});	} catch (err) {
		console.error('Template upload failed:', err);
		await recordAudit({ 
			actor, 
			action: 'template.upload', 
			status: 'failure', 
			details: String(err.message || err) 
		});
		return res.status(500).json({ 
			success: false, 
			message: err.message || 'Failed to upload template' 
		});
	}
};

/**
 * Get extracted text file
 */
exports.getExtractedText = async (req, res) => {
	try {
		const fileName = req.params.fileName;
		const filePath = path.join(UPLOADS_DIR, fileName);
		
		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ 
				success: false, 
				message: 'Extracted text file not found' 
			});
		}
		
		const text = fs.readFileSync(filePath, 'utf8');
		return res.json({ 
			success: true, 
			data: { fileName, text } 
		});
		
	} catch (err) {
		console.error('Failed to get extracted text:', err);
		return res.status(500).json({ 
			success: false, 
			message: 'Failed to read extracted text file' 
		});
	}
};

module.exports = exports;
 
/**
 * Extract text from an uploaded file without saving (DOCX/PDF/Excel supported)
 * Body: { fileName, fileType, content(base64 for binary or plain text) }
 */
exports.extractTextOnly = async (req, res) => {
	try {
		const { fileName, fileType, content } = req.body || {};
		if (!fileName || !fileType) {
			return res.status(400).json({ success: false, message: 'fileName and fileType are required' });
		}

		let text = content || '';
		if (fileType === '.docx') {
			const result = await extractTextFromDocx(content);
			if (!result) return res.status(500).json({ success: false, message: 'Failed to extract text from DOCX' });
			text = result;
		} else if (fileType === '.pdf') {
			const result = await extractTextFromPdf(content);
			if (!result) return res.status(500).json({ success: false, message: 'Failed to extract text from PDF' });
			text = result;
		} else if (fileType === '.xlsx' || fileType === '.xls') {
			const result = await extractTextFromExcel(content);
			if (!result) return res.status(500).json({ success: false, message: 'Failed to extract text from Excel' });
			text = result;
		} else if (fileType === '.md' || fileType === '.txt') {
			// passthrough plain text
			text = String(content || '');
		} else {
			return res.status(400).json({ success: false, message: 'Unsupported fileType' });
		}

		return res.json({ success: true, data: { fileName, text } });
	} catch (err) {
		console.error('extractTextOnly failed:', err);
		return res.status(500).json({ success: false, message: 'Extraction failed' });
	}
};
