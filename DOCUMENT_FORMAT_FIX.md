# Document Download Formatting Fix

## Problem
Downloaded documents (PDF, DOCX, ZIP) did not match the original standard templates. The generated files had:
- No tables or structured formatting
- Simple text-based content instead of professional templates
- Missing document metadata sections (Document Details, Document Approvers, Document History)
- Basic markdown-style formatting instead of Word tables and styling

### Comparison:
- **Downloaded PDF (Before)**: Plain text with basic headings
- **Standard Template**: Professional Word document with tables, borders, proper formatting

## Root Cause
The document generation logic was:
1. Extracting text from uploaded DOCX templates (`.txt` files)
2. Converting markdown-like text to PDF/DOCX from scratch
3. Losing all original formatting, tables, and structure

## Solution

### Installed Dependencies
```bash
npm install docxtemplater pizzip docx-templates --save
```

### Key Changes

#### 1. Use Original DOCX Templates Directly
Instead of generating new documents from text, the system now:
- Uses the uploaded DOCX templates as base files
- Replaces placeholders directly in the DOCX XML
- Preserves all tables, formatting, and styling

#### 2. Smart Placeholder Replacement
The code now replaces various placeholder formats:
- `(COMPANY NAME)`
- `(Company name)`
- `(Company Name)`
- `[Organization Name]`
- etc.

With the actual organization name from user input.

#### 3. Updated Download Flow

**For DOCX Downloads:**
1. Check if document has `uploadedTemplateMeta.sourceFile`
2. If yes, load the original DOCX file
3. Use PizZip to extract document XML
4. Replace placeholders in XML directly
5. Regenerate DOCX with all original formatting intact
6. Serve to user

**For PDF Downloads:**
- Currently falls back to text-based PDF generation
- Future enhancement: Convert filled DOCX to PDF using external tools

### Code Changes

**File:** `server/src/routes/documents.js`

#### Added Imports:
```javascript
const Docxtemplater = require('docxtemplater');
const PizZip = require('pizzip');
const { Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');
```

#### New Download Logic (lines ~940-1020):
```javascript
// PRIORITY 1: If we have an original uploaded DOCX file, use it as template
if (doc.uploadedTemplateMeta && doc.uploadedTemplateMeta.sourceFile) {
    const sourcePath = path.join(UPLOADS_DIR, doc.uploadedTemplateMeta.sourceFile);
    
    if (fs.existsSync(sourcePath) && path.extname(sourcePath) === '.docx') {
        // Read template
        const content = fs.readFileSync(sourcePath, 'binary');
        const zip = new PizZip(content);
        
        // Get main document XML
        let docXml = zip.files['word/document.xml'].asText();
        
        // Replace placeholders
        const companyName = doc.variables?.orgName || 'Your Organization';
        docXml = docXml.replace(/\(COMPANY NAME\)/g, companyName);
        docXml = docXml.replace(/\(Company name\)/g, companyName);
        // ... more replacements
        
        // Update XML
        zip.file('word/document.xml', docXml);
        
        // Generate DOCX
        const buf = zip.generate({ type: 'nodebuffer', compression: 'DEFLATE' });
        
        // Serve DOCX
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', `attachment; filename="${doc.policyName}.docx"`);
        return res.send(buf);
    }
}
```

## Testing Steps

### Test 1: Download DOCX with Original Template
1. Navigate to Dashboard → Documents
2. Find a document generated from uploaded template (e.g., "System Access Control Procedure")
3. Click Download → DOCX
4. Open downloaded file
5. ✅ Verify it has tables with borders
6. ✅ Verify "Document Details" section is formatted as table
7. ✅ Verify company name is filled in (not "(Company name)")
8. ✅ Verify all original formatting is preserved

### Test 2: Download PDF (Current Limitation)
1. Same document
2. Click Download → PDF
3. ✅ PDF downloads (may still be text-based for now)
4. Note: PDF conversion from DOCX requires external tools (future enhancement)

### Test 3: Download ZIP
1. Download multiple documents as ZIP
2. Extract ZIP
3. ✅ Verify DOCX files inside have proper formatting

### Test 4: Compare with Original
1. Download generated "System Access Control Procedure.docx"
2. Open original template from `uploads/` directory
3. Compare side-by-side
4. ✅ Layout should match exactly
5. ✅ Only difference should be filled placeholders

## Files Modified
- `server/src/routes/documents.js` (Lines 1-12, 940-1050)
- `server/package.json` (Added dependencies)

## Dependencies Added
```json
{
  "docxtemplater": "^3.x.x",
  "pizzip": "^3.x.x",
  "docx-templates": "^4.x.x",
  "pdf-lib": "^1.x.x"
}
```

## Current Limitations

### PDF Conversion
- **Issue**: True DOCX→PDF conversion requires external tools (LibreOffice, Puppeteer, etc.)
- **Current Behavior**: PDF downloads still use text-based generation
- **Workaround**: Download DOCX and convert to PDF using Word/LibreOffice
- **Future Enhancement**: Install LibreOffice headless or use cloud conversion API

### Placeholder Coverage
Currently replaces:
- ✅ Company name variants
- ❌ DPO name (can be added)
- ❌ Effective date (can be added)
- ❌ Other metadata fields

### Template Requirements
- Requires original DOCX files in `uploads/` directory
- If template not found, falls back to text-based generation
- Placeholders must match expected format: `(Variable name)` or `[Variable name]`

## Future Enhancements

### 1. Full PDF Support
Install LibreOffice for server-side conversion:
```bash
# Linux
apt-get install libreoffice-writer libreoffice-common
npm install libreoffice-convert

# Usage
const libre = require('libreoffice-convert');
libre.convert(docxBuffer, '.pdf', undefined, (err, pdfBuffer) => {
    res.send(pdfBuffer);
});
```

### 2. More Placeholder Support
Add replacement for:
- DPO name
- Effective date
- Document version
- Review frequency
- Approver names
- Custom fields

### 3. Template Validation
- Validate DOCX structure before use
- Check for required placeholders
- Warn if placeholders not found

### 4. Bulk Operations
- Download all documents in correct format
- Batch placeholder replacement
- Template library management

## Success Criteria
✅ DOCX downloads preserve original template formatting
✅ Tables, borders, and styling maintained
✅ Company name placeholders replaced correctly
✅ No errors during download
✅ Files open correctly in Microsoft Word/LibreOffice
⚠️ PDF downloads work but may not have full formatting (future enhancement)

## Notes
- The `docxtemplater` library was initially tried but had issues with parentheses delimiters
- Direct XML manipulation using `pizzip` proved more reliable
- Original template files must exist in `server/src/uploads/` directory
- Template filenames should match the format: `{Template Name} v1.0_{timestamp}.docx`

## Server Restart
Server should auto-restart with nodemon. If manual restart needed:
```powershell
cd server
npm run dev
```

## Verification Commands
```powershell
# Check uploaded templates
Get-ChildItem -Path "server\src\uploads" -Filter "*.docx" | Select-Object Name

# Check document records
Get-Content "server\src\data\documents.json" | ConvertFrom-Json | Select-Object policyName, uploadedTemplateMeta
```
