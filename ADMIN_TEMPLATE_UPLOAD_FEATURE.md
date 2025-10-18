# Admin Template Upload Feature

## Overview
Admins can now upload policy templates directly from their local device in the Admin Control Panel. Uploaded templates automatically appear in the template list and can be used for policy generation.

## Implementation Date
January 7, 2025

---

## Features

### 1. Direct File Upload
- **Location**: Admin Dashboard → Templates Tab
- **Button**: Green "📤 Upload Template" button in the top-right corner
- **Supported Formats**: `.md`, `.txt`, `.docx`, `.pdf`
- **Process**: One-click upload → template automatically created

### 2. Upload in Modal
- **Location**: Edit/Add Template Modal → Content Section
- **Button**: "Load from file" button above content textarea
- **Purpose**: Load file content into the editor for review/editing before saving

---

## How It Works

### User Flow: Direct Upload

```
1. Admin clicks "📤 Upload Template"
   ↓
2. File picker opens
   ↓
3. Admin selects template file (.md, .txt, .docx, or .pdf)
   ↓
4. System validates file type
   ↓
5. File is read and processed
   ↓
6. Template automatically created:
   - Title: Extracted from filename
   - Control: Default "A.0.0" (admin can edit)
   - Version: Default "v1.0"
   - Content: File content
   - Metadata: Filename and file type stored
   ↓
7. Success toast appears: "Template '[name]' uploaded successfully!"
   ↓
8. Template list refreshes
   ↓
9. New template appears with green "📤 Uploaded" badge
```

### User Flow: Upload in Modal

```
1. Admin clicks "Add Template" or "Edit" on existing template
   ↓
2. Modal opens with form
   ↓
3. Admin clicks "Load from file" button
   ↓
4. File picker opens
   ↓
5. Admin selects file
   ↓
6. File content loads into textarea
   ↓
7. Admin can review/edit content
   ↓
8. Admin fills in Title, Control, Version
   ↓
9. Admin clicks "Save"
   ↓
10. Template saved with all metadata
```

---

## Visual Elements

### Upload Button (Main)
```
┌────────────────────────────────┐
│  📤 Upload Template            │  ← Green (#10B981)
└────────────────────────────────┘
```

**States:**
- **Ready**: Green, clickable
- **Uploading**: Green 60% opacity, "Uploading..." text, disabled

### Uploaded Template Badge
```
┌──────────────────────────────────────────────────┐
│ Information Security Policy  [📤 Uploaded]       │
│ Control: A.5.1 • Version: v1.2 • Used 235 times  │
│ • File: information_security_policy.md           │
└──────────────────────────────────────────────────┘
```

**Badge Style:**
- Green background (#10B981)
- White text
- Small font (0.75rem)
- Rounded corners

### Modal File Upload Button
```
┌────────────────────────────────┐
│  📄 Load from file             │  ← Gray (#F3F4F6)
└────────────────────────────────┘
```

**Location:** Top-right of Content section in modal

---

## File Processing

### Supported File Types

| Extension | Type | Processing Method |
|-----------|------|-------------------|
| `.md` | Markdown | Read as text |
| `.txt` | Plain text | Read as text |
| `.docx` | Word document | Read as binary, base64 encoded |
| `.pdf` | PDF document | Read as binary, base64 encoded |

### Text Files (.md, .txt)
```javascript
1. File selected
2. Read as text using FileReader.readAsText()
3. Content stored directly in template.content
4. Ready for use
```

### Binary Files (.docx, .pdf)
```javascript
1. File selected
2. Read as ArrayBuffer using FileReader.readAsArrayBuffer()
3. Convert to base64 encoding
4. Store encoded content in template.content
5. Note: May require server-side decoding for rendering
```

---

## Data Structure

### Uploaded Template Object
```javascript
{
  id: "auto-generated",
  title: "information_security_policy",  // From filename
  control: "A.0.0",                       // Default, editable
  version: "v1.0",                        // Default, editable
  usage: 0,                               // Starts at 0
  content: "# Information Security...",  // File content
  fileName: "information_security_policy.md",
  fileType: ".md",
  createdAt: "2025-01-07T...",
  updatedAt: "2025-01-07T..."
}
```

---

## User Interface

### Before Upload
```
╔══════════════════════════════════════════════════════╗
║              Template Management                     ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║  [📤 Upload Template]  [+ Add Template]             ║
║                                                      ║
║  ┌────────────────────────────────────────────────┐ ║
║  │ Information Security Policy                    │ ║
║  │ Control: A.5.1 • Version: v1.2 • Used 235 times│ ║
║  │ [Edit] [Delete]                                │ ║
║  └────────────────────────────────────────────────┘ ║
║                                                      ║
║  ┌────────────────────────────────────────────────┐ ║
║  │ Backup Policy                                  │ ║
║  │ Control: A.8.3 • Version: v1.1 • Used 189 times│ ║
║  │ [Edit] [Delete]                                │ ║
║  └────────────────────────────────────────────────┘ ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
```

### After Upload (New Template Appears)
```
╔══════════════════════════════════════════════════════╗
║              Template Management                     ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║  [📤 Upload Template]  [+ Add Template]             ║
║                                                      ║
║  ┌────────────────────────────────────────────────┐ ║
║  │ Access Control Policy [📤 Uploaded]            │ ║
║  │ Control: A.0.0 • Version: v1.0 • Used 0 times  │ ║
║  │ • File: access_control_policy.md               │ ║
║  │ [Edit] [Delete]                                │ ║
║  └────────────────────────────────────────────────┘ ║
║                                                      ║
║  ┌────────────────────────────────────────────────┐ ║
║  │ Information Security Policy                    │ ║
║  │ Control: A.5.1 • Version: v1.2 • Used 235 times│ ║
║  │ [Edit] [Delete]                                │ ║
║  └────────────────────────────────────────────────┘ ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
```

### Edit Modal with File Upload
```
╔══════════════════════════════════════════════════════╗
║  Edit Template                                  [X]  ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║  ┌──────────────────────────────────────────────┐   ║
║  │ 📤 Uploaded File: access_control_policy.md   │   ║
║  │    (.md)                                     │   ║
║  └──────────────────────────────────────────────┘   ║
║                                                      ║
║  Title: [Access Control Policy              ]       ║
║  Control: [A.9.1                            ]       ║
║  Version: [v1.0                             ]       ║
║  Usage: [0                                  ]       ║
║                                                      ║
║  Content (from uploaded file) [📄 Load from file]   ║
║  ┌──────────────────────────────────────────────┐   ║
║  │ # Access Control Policy                      │   ║
║  │                                              │   ║
║  │ ## Purpose                                   │   ║
║  │ This policy defines...                       │   ║
║  │                                              │   ║
║  │ ## Scope                                     │   ║
║  │ This policy applies to...                    │   ║
║  └──────────────────────────────────────────────┘   ║
║                                                      ║
║                               [Cancel]  [Save]       ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
```

---

## Validation

### File Type Validation
```javascript
Accepted: .md, .txt, .docx, .pdf
Rejected: .exe, .js, .html, .png, etc.

Error Message: "Invalid file type. Please upload .md, .txt, .docx, or .pdf files"
```

### File Size
- **Current**: No limit (handled by browser)
- **Recommended**: Add 10MB limit for large files
- **Future Enhancement**: Show file size in UI

---

## Error Handling

### Error Scenarios

| Error | User Message | Action |
|-------|--------------|--------|
| Invalid file type | "Invalid file type. Please upload .md, .txt, .docx, or .pdf files" | File rejected, no upload |
| File read error | "Failed to read file" | Upload cancelled |
| Network error | "Failed to upload template" | Can retry |
| Server error | "Failed to upload template" | Can retry |

### Success Messages

| Action | Message |
|--------|---------|
| Direct upload | "Template '[name]' uploaded successfully!" |
| Load in modal | "File loaded into editor" |
| Save after edit | "Template updated" |

---

## Backend Integration

### API Endpoint
```javascript
POST /v1/admin/templates
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "title": "access_control_policy",
  "control": "A.0.0",
  "version": "v1.0",
  "usage": 0,
  "content": "# Access Control Policy\n\n...",
  "fileName": "access_control_policy.md",
  "fileType": ".md"
}

Response:
{
  "success": true,
  "data": {
    "id": "tpl_123",
    "title": "access_control_policy",
    "control": "A.0.0",
    ...
  }
}
```

---

## Code Structure

### Files Modified
```
client/src/pages/admin/AdminDashboard.jsx
├── Added uploadingFile state
├── Added handleFileUpload function
├── Added upload button in UI
├── Added file info badge in template list
├── Added file upload in modal
└── Updated modal styling
```

### Key Functions

**handleFileUpload(event)**
```javascript
Purpose: Handle direct file upload (top button)
Process:
1. Validate file type
2. Read file content
3. Create template object
4. Call adminService.createTemplate()
5. Refresh template list
6. Show success message
```

**Modal File Loader**
```javascript
Purpose: Load file into modal editor
Process:
1. Read file as text
2. Update editingTemplate state
3. Populate textarea
4. User can edit before saving
```

---

## Benefits

### For Admins
1. **Fast Upload**: One-click to add new templates
2. **Flexibility**: Can upload from existing files or create manually
3. **Edit Capability**: Review and modify uploaded content before saving
4. **Organization**: File names automatically become template titles
5. **Tracking**: Know which templates were uploaded vs. manually created

### For System
1. **Reusability**: Import existing policy documents
2. **Consistency**: Use organization's existing templates
3. **Scalability**: Easy to add many templates at once
4. **Version Control**: Keep original filename and type metadata

---

## Usage Examples

### Example 1: Upload ISO 27001 Template
```
1. Admin has file: "A.5.1_Information_Security_Policy.md"
2. Clicks "📤 Upload Template"
3. Selects file
4. Template created automatically:
   - Title: "A.5.1_Information_Security_Policy"
   - Control: "A.0.0" (admin edits to "A.5.1")
   - Content: Full markdown content from file
5. Template appears with green "Uploaded" badge
6. Admin clicks "Edit" to set correct control number
7. Admin saves
8. Template ready for use in policy generation
```

### Example 2: Bulk Upload Templates
```
1. Admin has 10 policy template files
2. For each file:
   - Click "📤 Upload Template"
   - Select file
   - Wait for success message
3. All 10 templates now in system
4. Admin goes through and edits control numbers
5. All templates ready for use
```

### Example 3: Edit Uploaded Template
```
1. Admin uploads "incident_response.md"
2. Template created with default control "A.0.0"
3. Admin clicks "Edit" on the template
4. Modal shows:
   - Green banner: "Uploaded File: incident_response.md (.md)"
   - Content textarea with full file content
5. Admin updates:
   - Control: "A.5.33" (correct ISO 27001 control)
   - Version: "v2.0" (if it's an updated version)
6. Admin clicks "Save"
7. Template updated with correct metadata
```

---

## Future Enhancements

### Potential Improvements
1. **Drag & Drop**: Drag files directly onto page
2. **Bulk Upload**: Select multiple files at once
3. **File Size Limit**: Enforce maximum file size (e.g., 10MB)
4. **Preview**: Show file preview before uploading
5. **Download**: Allow downloading template as file
6. **Import/Export**: Export all templates as ZIP, import ZIP of templates
7. **File Conversion**: Automatically convert DOCX/PDF to markdown
8. **Template Library**: Pre-built template library to choose from
9. **Auto-Detection**: Auto-detect control number from filename/content
10. **Version History**: Track changes to uploaded templates

---

## Testing Checklist

### Manual Tests
- [ ] Upload .md file → Creates template successfully
- [ ] Upload .txt file → Creates template successfully
- [ ] Upload .docx file → Creates template with base64 content
- [ ] Upload .pdf file → Creates template with base64 content
- [ ] Upload invalid file type → Shows error message
- [ ] Upload button shows "Uploading..." during upload
- [ ] Template appears in list after upload
- [ ] Template has green "📤 Uploaded" badge
- [ ] Template shows filename in metadata
- [ ] Edit uploaded template → Can modify all fields
- [ ] Load file in modal → Content appears in textarea
- [ ] Delete uploaded template → Removes from list
- [ ] Refresh page → Uploaded templates persist

### Error Tests
- [ ] Network error during upload → Shows error message
- [ ] Invalid file type → Rejected with message
- [ ] Large file (100MB+) → Handles appropriately
- [ ] Empty file → Creates template with empty content
- [ ] Special characters in filename → Handled correctly

---

## Security Considerations

### Current Implementation
- File type validation (client-side)
- Content stored as text/base64
- Standard JWT authentication for API

### Recommendations
1. **Server-Side Validation**: Validate file types on backend
2. **File Scanning**: Scan uploaded files for malware
3. **Size Limits**: Enforce maximum file size
4. **Content Sanitization**: Sanitize content before storing
5. **Access Control**: Only admins can upload
6. **Audit Logging**: Log all template uploads
7. **Rate Limiting**: Prevent abuse of upload endpoint

---

## Summary

The template upload feature allows admins to:
- ✅ Upload templates from local files (.md, .txt, .docx, .pdf)
- ✅ See uploaded templates with distinctive badge
- ✅ Edit uploaded content before/after saving
- ✅ Track which templates came from files
- ✅ Quickly populate system with existing policy documents

**Result**: Faster template management, easier onboarding, more flexibility for admins.

---

*Feature Version: 1.0*
*Date: January 7, 2025*
*Status: Production-Ready ✅*
