# Document Text Extraction Feature

## Overview

This feature automatically extracts text from uploaded document files (.docx and .pdf) and saves them as .txt files in the `server/src/uploads` directory. This makes the content easily accessible and searchable.

## Supported File Types

- **Text Files**: `.md`, `.txt` - Directly stored as-is
- **Word Documents**: `.docx` - Text extracted using `mammoth` library
- **PDF Files**: `.pdf` - Text extracted using `pdf-parse` library

## Installation

### Required NPM Packages

```bash
cd server
npm install mammoth pdf-parse
```

### Dependencies Installed

1. **mammoth** - Extracts text from .docx files
2. **pdf-parse** - Extracts text from .pdf files

## Architecture

### Backend Components

#### 1. File Upload Controller
**File**: `server/src/controllers/fileUploadController.js`

**Functions**:
- `uploadTemplate()` - Main upload handler with text extraction
- `extractTextFromDocx()` - Extracts text from Word documents
- `extractTextFromPdf()` - Extracts text from PDF files
- `getExtractedText()` - Retrieves saved .txt files

**Flow**:
```
Upload File → Determine Type → Extract Text (if binary) → Save as .txt → Store in templates.json
```

#### 2. Routes
**File**: `server/src/routes/admin.js`

**Endpoints**:
- `POST /v1/admin/templates/upload` - Upload with text extraction
- `GET /v1/admin/templates/extracted/:fileName` - Get extracted text file
- `POST /v1/admin/templates` - Regular template creation (no file)

### Frontend Components

#### 1. Admin Dashboard
**File**: `client/src/pages/admin/AdminDashboard.jsx`

**Changes**:
- File upload handler checks file type
- Calls `uploadTemplate()` for .docx/.pdf files
- Calls `createTemplate()` for .md/.txt files
- Shows success toast with extraction confirmation

#### 2. Admin Service
**File**: `client/src/services/adminService.js`

**New Methods**:
```javascript
uploadTemplate(templateData)    // POST /admin/templates/upload
getExtractedText(fileName)       // GET /admin/templates/extracted/:fileName
```

## Usage

### Uploading a Document

1. **Admin Panel → Template Management**
2. Click "Upload Template" button
3. Select a file (.md, .txt, .docx, .pdf)
4. File is processed:
   - **.md/.txt**: Content stored directly
   - **.docx/.pdf**: Text extracted, saved as .txt file
5. Template created in templates.json

### Template Structure

After upload, template object contains:

```json
{
  "id": "information_security_policy",
  "title": "Information Security Policy",
  "control": "A.5.1",
  "version": "v1.0",
  "usage": 0,
  "content": "Extracted text content...",
  "fileName": "info_security_policy.docx",
  "fileType": ".docx",
  "extractedTextFile": "info_security_policy_1696723456789.txt",
  "uploadedAt": "2025-10-07T..."
}
```

### Directory Structure

```
server/
└── src/
    ├── uploads/                           # Extracted text files
    │   ├── info_security_policy_1696723456789.txt
    │   ├── backup_policy_1696723457890.txt
    │   └── incident_response_1696723458901.txt
    ├── data/
    │   └── templates.json                 # Template metadata
    └── controllers/
        └── fileUploadController.js        # Upload & extraction logic
```

## API Reference

### POST /v1/admin/templates/upload

Upload a template file with automatic text extraction.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "Information Security Policy",
  "control": "A.5.1",
  "version": "v1.0",
  "content": "base64-encoded-file-content or plain-text",
  "fileName": "info_security_policy.docx",
  "fileType": ".docx"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "information_security_policy",
    "title": "Information Security Policy",
    "control": "A.5.1",
    "version": "v1.0",
    "content": "Extracted text...",
    "fileName": "info_security_policy.docx",
    "fileType": ".docx",
    "extractedTextFile": "info_security_policy_1696723456789.txt",
    "uploadedAt": "2025-10-07T..."
  },
  "message": "Template uploaded successfully. Text extracted and saved to info_security_policy_1696723456789.txt"
}
```

**Error Responses**:

- `400` - Missing fileName or fileType
- `500` - Text extraction failed (missing packages)
- `500` - File write error

### GET /v1/admin/templates/extracted/:fileName

Retrieve the extracted text file content.

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "fileName": "info_security_policy_1696723456789.txt",
    "text": "Full extracted text content..."
  }
}
```

**Error Responses**:

- `404` - File not found
- `500` - Read error

## Text Extraction Details

### DOCX Extraction (mammoth)

**Features**:
- Extracts plain text from Word documents
- Removes formatting (bold, italic, etc.)
- Preserves paragraph structure
- Handles tables (converts to text)

**Limitations**:
- Images are ignored
- Complex formatting lost
- Headers/footers may be excluded

**Example**:
```javascript
const mammoth = require('mammoth');
const buffer = Buffer.from(base64Content, 'base64');
const result = await mammoth.extractRawText({ buffer });
return result.value; // Plain text
```

### PDF Extraction (pdf-parse)

**Features**:
- Extracts text from PDF pages
- Maintains page order
- Handles multi-page documents
- Supports most PDF formats

**Limitations**:
- Scanned PDFs (images) not supported (no OCR)
- Complex layouts may affect text order
- Images are ignored
- Forms and annotations excluded

**Example**:
```javascript
const pdfParse = require('pdf-parse');
const buffer = Buffer.from(base64Content, 'base64');
const data = await pdfParse(buffer);
return data.text; // Plain text
```

## Frontend Integration

### File Upload Handler

```javascript
const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  
  const reader = new FileReader();
  
  reader.onload = async (e) => {
    let content = '';
    
    // Text files: read as-is
    if (fileExtension === '.md' || fileExtension === '.txt') {
      content = e.target.result;
    } else {
      // Binary files: convert to base64
      content = btoa(
        new Uint8Array(e.target.result)
          .reduce((data, byte) => data + String.fromCharCode(byte), '')
      );
    }

    const templateData = {
      title: fileName,
      control: 'A.0.0',
      content,
      fileName: file.name,
      fileType: fileExtension
    };

    // Use upload endpoint for binary files
    if (fileExtension === '.docx' || fileExtension === '.pdf') {
      await adminService.uploadTemplate(templateData);
      toast.success('Text extracted and saved!');
    } else {
      await adminService.createTemplate(templateData);
      toast.success('Template uploaded!');
    }
  };

  // Read file based on type
  if (fileExtension === '.md' || fileExtension === '.txt') {
    reader.readAsText(file);
  } else {
    reader.readAsArrayBuffer(file);
  }
};
```

## Error Handling

### Missing Dependencies

**Error**:
```
Failed to extract text from DOCX file. Please install mammoth package.
```

**Solution**:
```bash
cd server
npm install mammoth
```

**Error**:
```
Failed to extract text from PDF file. Please install pdf-parse package.
```

**Solution**:
```bash
cd server
npm install pdf-parse
```

### File Not Found

**Error**:
```
Extracted text file not found
```

**Cause**: File was deleted or path incorrect

**Solution**: Re-upload the document

### Extraction Failed

**Error**:
```
Failed to extract text from DOCX: [error details]
```

**Common Causes**:
1. Corrupted file
2. Protected/encrypted document
3. Unsupported format
4. Memory issues (very large files)

**Solutions**:
- Try re-saving document
- Remove password protection
- Convert to newer format
- Split large documents

## File Naming Convention

Extracted text files are named:
```
{original_name_without_extension}_{timestamp}.txt
```

**Examples**:
- `info_security_policy.docx` → `info_security_policy_1696723456789.txt`
- `backup_policy.pdf` → `backup_policy_1696723457890.txt`
- `incident response.docx` → `incident_response_1696723458901.txt`

## Security Considerations

### File Size Limits

**Recommended**: Set file size limit in Express

```javascript
app.use(express.json({ limit: '10mb' }));
```

### File Type Validation

Frontend validates file extensions:
```javascript
const validTypes = ['.md', '.txt', '.docx', '.pdf'];
```

Backend should also validate MIME types.

### Access Control

All upload endpoints protected by:
1. Authentication middleware
2. Authorization (admin/owner roles only)

```javascript
router.use(authenticate);
router.use(authorize(['admin', 'owner']));
```

### Storage Security

- Files stored in `server/src/uploads` (not publicly accessible)
- Requires authentication to retrieve
- Original binary files not stored (only extracted text)

## Testing

### Manual Testing

1. **Upload .txt file**:
   - Should store directly
   - No extraction needed
   - Check templates.json

2. **Upload .docx file**:
   - Should extract text
   - Check `uploads/` directory for .txt file
   - Verify text content accurate

3. **Upload .pdf file**:
   - Should extract text
   - Check `uploads/` directory for .txt file
   - Verify text content readable

4. **Upload invalid file**:
   - Should reject with error
   - Check validation message

### Automated Tests

```javascript
describe('Template Upload', () => {
  it('should upload and extract text from DOCX', async () => {
    const file = fs.readFileSync('test.docx');
    const base64 = file.toString('base64');
    
    const response = await request(app)
      .post('/v1/admin/templates/upload')
      .set('Authorization', 'Bearer admin-token')
      .send({
        title: 'Test Policy',
        control: 'A.5.1',
        content: base64,
        fileName: 'test.docx',
        fileType: '.docx'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.extractedTextFile).toBeDefined();
  });
});
```

## Troubleshooting

### Issue: Text extraction returns empty string

**Cause**: Document is image-based (scanned PDF) or corrupted

**Solution**: 
- Use OCR tool first
- Re-save document
- Manually copy/paste text

### Issue: Extracted text has weird characters

**Cause**: Encoding issues

**Solution**: 
- Ensure UTF-8 encoding
- Check `fs.writeFileSync(filePath, extractedText, 'utf8')`

### Issue: Large files fail to upload

**Cause**: JSON payload size limit

**Solution**:
```javascript
app.use(express.json({ limit: '50mb' }));
```

### Issue: Permission denied writing to uploads/

**Cause**: Directory permissions

**Solution**:
```bash
chmod 755 server/src/uploads
```

## Future Enhancements

1. **OCR Support**: Extract text from scanned PDFs using Tesseract.js
2. **Format Preservation**: Save formatted content (Markdown conversion)
3. **Batch Upload**: Multiple files at once
4. **Preview**: Show extracted text before saving
5. **Edit Extraction**: Allow manual correction of extracted text
6. **File Cleanup**: Automatic deletion of old extracted files
7. **Versioning**: Keep multiple versions of extracted text
8. **Search**: Full-text search across all extracted documents

## Summary

✅ **Automatic text extraction** from .docx and .pdf files
✅ **Saved as .txt files** in `server/src/uploads/`
✅ **Template metadata** stored in templates.json
✅ **API endpoints** for upload and retrieval
✅ **Error handling** with helpful messages
✅ **Security** with authentication and authorization
✅ **Frontend integration** with file upload UI

The system now intelligently processes uploaded documents, making their content searchable and usable throughout the application!
