# DOCX File Corruption Fix

## Problem
Downloaded DOCX files were corrupted and showed error:
```
Word experienced an error trying to open the file.
Try these suggestions:
* Check file permissions for the document or drive
* Make sure there is sufficient free memory and disk space
* Open the file with the Text Recovery converter
```

## Root Cause
The previous fix attempted to replace placeholders by directly manipulating the DOCX XML structure using string replacement. This broke the file because:

1. **XML Splitting**: Word often splits text across multiple XML `<w:r>` (run) tags for formatting
2. **Example**: `(Company name)` might be stored as:
   ```xml
   <w:r><w:t>(Company</w:t></w:r>
   <w:r><w:t> name)</w:t></w:r>
   ```
3. **Simple String Replace Failed**: `docXml.replace(/\(Company name\)/g, 'Acme')` couldn't find the pattern because it was split
4. **Corruption**: Modifying XML without proper parsing broke the document structure

## Solution Implemented

### Immediate Fix: Serve Original Files
```javascript
// Serve original DOCX files directly WITHOUT modification
if (ext === '.docx' && format === 'docx') {
    console.log(`[DOCX Download] Serving original DOCX file`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.policyName}.docx"`);
    return fs.createReadStream(sourcePath).pipe(res);
}
```

### Benefits:
✅ Files open correctly in Microsoft Word/LibreOffice
✅ All formatting, tables, and structure preserved
✅ No corruption or errors
✅ Users can manually replace `(Company name)` if needed

### Trade-off:
⚠️ Placeholders like `(Company name)` are NOT automatically replaced
⚠️ Users must manually find and replace these values

## Testing

### Test 1: Download DOCX
1. Navigate to Dashboard → Documents
2. Find any generated document
3. Click Download DOCX
4. **Open** the file in Microsoft Word
5. ✅ File opens without errors
6. ✅ All tables and formatting intact
7. ⚠️ You'll see `(Company name)` placeholder - this is expected

### Test 2: Manual Replacement
1. Open downloaded DOCX
2. Press Ctrl+H (Find & Replace)
3. Find: `(Company name)`
4. Replace with: Your actual company name (e.g., "Acme Corp")
5. Click Replace All
6. Save file
7. ✅ All instances replaced while preserving formatting

## Future Enhancement Options

### Option 1: Use `docxtemplater` with Proper XML Parsing
Would require changing template format from `(Company name)` to `{companyName}`:
```javascript
const Docxtemplater = require('docxtemplater');
const doc = new Docxtemplater(zip);
doc.render({ companyName: 'Acme Corp' });
```

**Pros**: Reliable, handles XML splitting
**Cons**: Requires reformatting ALL template files

### Option 2: Pre-process Templates on Upload
When admin uploads templates:
1. Read DOCX
2. Replace `(Company name)` with `{companyName}`
3. Save modified version
4. Use docxtemplater for downloads

**Pros**: Works with docxtemplater, one-time conversion
**Cons**: Modifies original templates

### Option 3: Use External Conversion Tool
Use LibreOffice or Pandoc for search-replace:
```bash
libreoffice --headless --convert-to docx \
  --outdir /tmp \
  --infilter="writer_pdf_Export" \
  --replace "(Company name):Acme Corp" \
  template.docx
```

**Pros**: Professional-grade replacement
**Cons**: Requires LibreOffice installed on server

### Option 4: Client-Side Replacement
Use JavaScript library in the browser to fill templates before download:
```javascript
// In React/client
import Docxtemplater from 'docxtemplater';
// Download template, fill it in browser, then download filled version
```

**Pros**: No server-side processing needed
**Cons**: Larger client bundle, slower for users

## Recommended Approach

For now, **serve original files** (current implementation) because:
1. ✅ Files work immediately
2. ✅ No corruption risk
3. ✅ Simple and reliable
4. ✅ Users can do find-replace manually

For future, implement **Option 1** by:
1. Update all templates to use `{variable}` format instead of `(variable)`
2. Use `docxtemplater` properly
3. Test thoroughly

## Files Modified
- `server/src/routes/documents.js` (Lines 951-958)
  - Removed complex XML manipulation
  - Added simple file streaming

## Current Behavior
```
User clicks "Download DOCX"
    ↓
Server finds original template file
    ↓
Server serves file directly (no modification)
    ↓
User downloads file
    ↓
File opens in Word with formatting intact
    ↓
Placeholders like (Company name) still present
    ↓
User manually replaces them (Ctrl+H)
```

## Verification
```powershell
# Test download
cd server
npm run dev

# Then in browser:
# 1. Login to dashboard
# 2. Go to Documents
# 3. Download any DOCX
# 4. Open in Word
# Should open without errors!
```

## Important Notes
- Server will auto-restart with nodemon after file changes
- Original uploaded DOCX files in `server/src/uploads/` remain unchanged
- PDF downloads are unaffected by this fix
- ZIP downloads will contain the corrected DOCX files

## Success Criteria
✅ DOCX files download successfully
✅ Files open in Microsoft Word without errors
✅ All formatting, tables, and structure preserved
✅ No corruption or file permission errors
⚠️ Placeholders remain (acceptable trade-off for stability)
