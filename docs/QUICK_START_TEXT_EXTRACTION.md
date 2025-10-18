# Quick Start: Document Text Extraction

## 🎯 What This Does

When you upload a .docx or .pdf file to the Template Management section:
1. ✅ Text is automatically extracted from the file
2. ✅ Saved as a .txt file in `server/src/uploads/`
3. ✅ Template created with extracted content
4. ✅ Ready to use in policy generation

## 📦 Setup

### 1. Install Required Packages

```bash
cd server
npm install mammoth pdf-parse
```

### 2. Ensure Directory Exists

The `server/src/uploads/` directory is automatically created on first upload.

## 🚀 How to Use

### Step 1: Go to Admin Panel
- Navigate to Admin Dashboard
- Click "Template Management" tab

### Step 2: Upload Document
- Click "Upload Template" button
- Select your file (.docx, .pdf, .md, or .txt)
- Wait for processing

### Step 3: Verify Upload
- Check success message: "Text extracted and saved!"
- Template appears in template list
- Extracted text file saved in `server/src/uploads/`

## 📝 Example

### Before Upload:
```
info_security_policy.docx
```

### After Upload:

**Templates.json**:
```json
{
  "id": "info_security_policy",
  "title": "Information Security Policy",
  "control": "A.5.1",
  "content": "1. PURPOSE\nThis policy establishes...",
  "fileName": "info_security_policy.docx",
  "fileType": ".docx",
  "extractedTextFile": "info_security_policy_1696723456789.txt"
}
```

**File Created**:
```
server/src/uploads/info_security_policy_1696723456789.txt
```

**Content**:
```
1. PURPOSE
This policy establishes the framework for information security...

2. SCOPE
This policy applies to all employees...
```

## 🔍 What Gets Extracted

### .docx Files (Word Documents)
- ✅ All text content
- ✅ Paragraph structure
- ✅ Table text
- ❌ Images
- ❌ Formatting (bold, colors, etc.)

### .pdf Files
- ✅ Text content from all pages
- ✅ Page order maintained
- ❌ Images
- ❌ Scanned documents (no OCR)
- ❌ Forms/annotations

### .md/.txt Files
- ✅ Stored directly (no extraction needed)
- ✅ Markdown formatting preserved

## ✅ Verification Checklist

After uploading a document:

- [ ] Success toast appears
- [ ] Template shows in list
- [ ] Template has extracted text content
- [ ] File exists in `server/src/uploads/`
- [ ] File name follows pattern: `{name}_{timestamp}.txt`
- [ ] Text is readable and complete

## 🛠️ Troubleshooting

### Error: "Failed to extract text from DOCX file"
**Solution**: 
```bash
cd server
npm install mammoth
npm start
```

### Error: "Failed to extract text from PDF file"
**Solution**: 
```bash
cd server
npm install pdf-parse
npm start
```

### Extracted text is empty
**Problem**: Scanned PDF or image-based document
**Solution**: Use text-based PDF or OCR tool first

### File too large
**Problem**: JSON payload limit exceeded
**Solution**: In `server/src/app.js`, increase limit:
```javascript
app.use(express.json({ limit: '50mb' }));
```

## 🔐 Security

- Only admins can upload templates
- Files stored server-side (not public)
- Requires authentication to access
- Binary files not stored (only extracted text)

## 📂 File Locations

```
project/
├── server/
│   ├── src/
│   │   ├── uploads/                    # Extracted .txt files
│   │   │   ├── policy1_123456.txt
│   │   │   └── policy2_123457.txt
│   │   ├── data/
│   │   │   └── templates.json          # Template metadata
│   │   └── controllers/
│   │       └── fileUploadController.js # Upload logic
│   └── package.json                    # Dependencies
└── docs/
    └── TEXT_EXTRACTION_FEATURE.md      # Full documentation
```

## 🎉 Benefits

1. **Automatic Processing**: No manual copying of text
2. **Searchable Content**: All text in plain .txt format
3. **Version Control**: Timestamped file names
4. **Backup**: Original content preserved as text
5. **Integration**: Ready for policy generation

## 📊 Supported Workflows

### Workflow 1: Upload Word Document
```
.docx file → Upload → Text Extraction → .txt saved → Template created
```

### Workflow 2: Upload PDF Policy
```
.pdf file → Upload → Text Extraction → .txt saved → Template created
```

### Workflow 3: Upload Markdown
```
.md file → Upload → Direct Storage → Template created
```

## 🔄 API Endpoints

**Upload with extraction**:
```
POST /v1/admin/templates/upload
```

**Get extracted text**:
```
GET /v1/admin/templates/extracted/{fileName}
```

**Get all templates**:
```
GET /v1/admin/templates
```

---

**That's it! You're ready to upload and extract text from documents.** 🎊
