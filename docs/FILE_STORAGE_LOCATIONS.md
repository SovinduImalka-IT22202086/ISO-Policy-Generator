# File Storage Locations Guide

## Overview

This document describes where uploaded files and extracted data are stored in the ISO27001 Policy Generator application.

---

## 📁 Storage Locations

### 1. Extracted Text Files (.txt)

**Primary Storage Location:**
```
server/src/uploads/
```

**Full Absolute Path:**
```
C:\Users\User\Desktop\Web\iso27001-policy-generator\server\src\uploads\
```

**What's Stored:**
- Plain text extracted from uploaded DOCX and PDF files
- Each file is saved as a `.txt` file

**Naming Convention:**
```
{original_filename_without_extension}_{timestamp}.txt
```

**Examples:**
```
Cloud Onboarding and Offboarding Procedure v1.0_1759912697363.txt
Cryptographic and Key Management Procedure v1.0_1759912684828.txt
```

**File Sizes:**
- Small: 8 KB - 20 KB (typical procedure documents)
- Medium: 20 KB - 100 KB (comprehensive policies)
- Large: 100 KB+ (detailed documentation)

**Currently Stored Files:**
```
📄 Cloud Onboarding and Offboarding Procedure v1.0_1759912697363.txt (8.78 KB)
📄 Cryptographic and Key Management Procedure v1.0_1759912684828.txt (16.65 KB)
```

---

### 2. Template Metadata & Full Content (JSON)

**Storage Location:**
```
server/src/data/templates.json
```

**Full Absolute Path:**
```
C:\Users\User\Desktop\Web\iso27001-policy-generator\server\src\data\templates.json
```

**What's Stored:**
- Template metadata (id, title, control, version, usage count)
- Full extracted text content (in `content` field)
- Reference to the extracted .txt file (in `extractedTextFile` field)
- Original file information (fileName, fileType)
- Upload timestamp

**Structure:**
```json
[
  {
    "id": "cloud_onboarding_and_offboarding_procedure_v1_0",
    "title": "Cloud Onboarding and Offboarding Procedure v1.0",
    "content": "...(full extracted text)...",
    "control": "A.0.0",
    "version": "v1.0",
    "usage": 0,
    "fileName": "Cloud Onboarding and Offboarding Procedure v1.0.docx",
    "fileType": ".docx",
    "extractedTextFile": "Cloud Onboarding and Offboarding Procedure v1.0_1759912697363.txt",
    "uploadedAt": "2025-10-08T08:38:17.367Z"
  }
]
```

---

### 3. Original Uploaded Files

**⚠️ Important Note:**
The original uploaded files (DOCX, PDF) are **NOT stored on the server**.

**Why?**
- The application only needs the text content, not the binary files
- Saves disk space (text is much smaller than binary files)
- Improves performance

**What Happens:**
1. User uploads DOCX/PDF file via browser
2. File is read in browser and converted to Base64
3. Sent to server via API
4. Server extracts text using `mammoth` (DOCX) or `pdf-parse` (PDF)
5. Text is saved to `.txt` file and `templates.json`
6. Original binary data is discarded

**If You Need the Original Files:**
- They are only available on the user's local machine where they were uploaded from
- The extracted text (.txt files) can be converted back to documents if needed

---

## 🔄 Data Flow Diagram

```
┌─────────────────┐
│  User Uploads   │
│  DOCX/PDF File  │
└────────┬────────┘
         │
         │ (1) File read in browser
         ▼
┌─────────────────┐
│  Base64 Encode  │
│  (Frontend)     │
└────────┬────────┘
         │
         │ (2) POST to /admin/templates/upload
         ▼
┌─────────────────────────────────┐
│  Server: Text Extraction        │
│  - mammoth (for DOCX)           │
│  - pdf-parse (for PDF)          │
└────────┬───────────┬────────────┘
         │           │
         │           │ (3) Save extracted text
         │           ▼
         │  ┌──────────────────────┐
         │  │  server/src/uploads/ │
         │  │  (filename_timestamp │
         │  │   .txt)              │
         │  └──────────────────────┘
         │
         │ (4) Save metadata + content
         ▼
┌──────────────────────────┐
│  server/src/data/        │
│  templates.json          │
└──────────────────────────┘
```

---

## 📊 Storage Comparison

| Storage Type | Location | Size | Purpose | Backup Priority |
|-------------|----------|------|---------|----------------|
| **Extracted Text Files** | `server/src/uploads/` | Small (KB) | Quick access to text | Medium |
| **Template Metadata** | `server/src/data/templates.json` | Medium (MB) | Complete template data | **HIGH** |
| **Original Files** | Not stored | N/A | N/A | N/A |

---

## 🔍 How to Access Files

### Via File System

**View Extracted Text Files:**
```powershell
# Navigate to uploads directory
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server\src\uploads

# List all files
dir

# Read a specific file
type "Cloud Onboarding and Offboarding Procedure v1.0_1759912697363.txt"
```

**View Template Metadata:**
```powershell
# Navigate to data directory
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server\src\data

# View templates.json
type templates.json

# Or open in VS Code
code templates.json
```

### Via API

**Get All Templates (Lightweight):**
```http
GET http://localhost:5000/v1/admin/templates
Authorization: Bearer <your-token>
```

**Get Single Template (Full Content):**
```http
GET http://localhost:5000/v1/admin/templates/{template-id}
Authorization: Bearer <your-token>
```

**Get Extracted Text File:**
```http
GET http://localhost:5000/v1/admin/templates/extracted/{filename}
Authorization: Bearer <your-token>
```

---

## 🛠️ Configuration

The storage paths are configured in:

**File:** `server/src/controllers/fileUploadController.js`

```javascript
const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');
```

**To Change Storage Location:**
1. Modify the path constants in `fileUploadController.js`
2. Ensure the directories exist or create them
3. Update file permissions if needed
4. Restart the server

---

## 📋 File Management Tips

### Backup Strategy

**Critical Files to Backup:**
1. `server/src/data/templates.json` (Priority: HIGH)
2. `server/src/uploads/*.txt` (Priority: Medium)

**Backup Command:**
```powershell
# Create backup directory
mkdir backups

# Copy templates.json
copy "server\src\data\templates.json" "backups\templates_$(Get-Date -Format 'yyyy-MM-dd').json"

# Copy all extracted text files
xcopy "server\src\uploads\*.txt" "backups\uploads\" /Y
```

### Cleanup Old Files

If you need to clean up old extracted text files:

```powershell
# Delete text files older than 30 days
Get-ChildItem "server\src\uploads\*.txt" | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | Remove-Item
```

### Disk Space Monitoring

**Check Current Usage:**
```powershell
# Size of uploads directory
Get-ChildItem "server\src\uploads" -Recurse | Measure-Object -Property Length -Sum

# Size of templates.json
(Get-Item "server\src\data\templates.json").Length
```

---

## 🔒 Security Considerations

### File Access Control

1. **Authentication Required**: All file operations require valid JWT token with admin/owner role
2. **Path Traversal Prevention**: File names are sanitized to prevent directory traversal attacks
3. **File Type Validation**: Only allowed file types (.md, .txt, .docx, .pdf) are accepted

### File Permissions

**Recommended Permissions:**
```
server/src/uploads/     → Read/Write for server process only
server/src/data/        → Read/Write for server process only
```

**Windows:**
```powershell
# Restrict access to uploads directory (example)
icacls "server\src\uploads" /inheritance:r
icacls "server\src\uploads" /grant:r "BUILTIN\Administrators:(OI)(CI)F"
```

---

## 📝 Current Storage Status

**As of:** October 8, 2025, 2:08 PM

**Extracted Text Files:** 2 files
```
1. Cloud Onboarding and Offboarding Procedure v1.0_1759912697363.txt (8.78 KB)
2. Cryptographic and Key Management Procedure v1.0_1759912684828.txt (16.65 KB)
```

**Total Extracted Text Size:** ~25 KB

**Templates in Database:** 5 templates
- 2 uploaded DOCX files (with extracted text)
- 3 pre-existing templates (manual/markdown)

**Estimated templates.json Size:** ~500 KB - 1 MB (includes full content)

---

## 🚨 Troubleshooting

### "Cannot find uploads directory"

**Solution:**
```powershell
# Create the directory if it doesn't exist
mkdir "C:\Users\User\Desktop\Web\iso27001-policy-generator\server\src\uploads"
```

### "Permission denied" when accessing files

**Solution:**
1. Check file permissions
2. Ensure server process has read/write access
3. Run VS Code as administrator if needed

### "File not found" errors

**Solution:**
1. Verify the file exists: `dir server\src\uploads`
2. Check the filename in `templates.json` matches the actual file
3. Ensure paths use correct separators (`\` on Windows)

---

## 📞 Need Help?

If you need to:
- Change storage locations
- Implement file rotation
- Add cloud storage integration
- Set up automatic backups

Refer to the server configuration files or modify the paths in `fileUploadController.js`.
