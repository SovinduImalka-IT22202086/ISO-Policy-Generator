# Admin Guide: How to Upload Templates

## Quick Start

### Upload a Template (3 Easy Steps)

1. **Go to Templates Tab**
   - Log in to Admin Control Panel
   - Click "Templates" in the navigation

2. **Click Upload Button**
   - Click the green "📤 Upload Template" button
   - Select your template file (.md, .txt, .docx, or .pdf)

3. **Done!**
   - Template automatically appears in the list
   - Edit if needed to set control number

---

## Detailed Instructions

### Method 1: Direct Upload (Fastest)

**When to use:** You have a ready-to-use template file

**Steps:**
```
1. Open Admin Dashboard
   └─ Click "Templates" tab

2. Click "📤 Upload Template"
   └─ File picker opens

3. Select your template file
   └─ Supported: .md, .txt, .docx, .pdf

4. Wait for success message
   └─ "Template '[name]' uploaded successfully!"

5. Template appears with green "📤 Uploaded" badge
   └─ Default control: A.0.0
   └─ Default version: v1.0

6. (Optional) Click "Edit" to update:
   └─ Control number (e.g., A.5.1)
   └─ Version (e.g., v1.2)
   └─ Content (if needed)

7. Click "Save"
```

### Method 2: Upload in Editor (For Review)

**When to use:** You want to review/edit content before saving

**Steps:**
```
1. Click "+ Add Template" button

2. In the modal:
   └─ Fill in Title, Control, Version

3. Click "📄 Load from file" button
   └─ Above the Content textarea

4. Select your file
   └─ Content loads into editor

5. Review and edit content
   └─ Make any changes needed

6. Click "Save"
   └─ Template created with your edits
```

---

## What You'll See

### Before Upload
```
Template Management                [📤 Upload Template]  [+ Add Template]

┌─────────────────────────────────────────────────────┐
│ Information Security Policy                         │
│ Control: A.5.1 • Version: v1.2 • Used 235 times    │
│ [Edit] [Delete]                                     │
└─────────────────────────────────────────────────────┘
```

### After Upload
```
Template Management                [📤 Upload Template]  [+ Add Template]

┌─────────────────────────────────────────────────────┐
│ Access Control Policy  [📤 Uploaded]                │  ← New!
│ Control: A.0.0 • Version: v1.0 • Used 0 times      │
│ • File: access_control_policy.md                    │
│ [Edit] [Delete]                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Information Security Policy                         │
│ Control: A.5.1 • Version: v1.2 • Used 235 times    │
│ [Edit] [Delete]                                     │
└─────────────────────────────────────────────────────┘
```

**Green Badge** = Template was uploaded from file
**File Info** = Original filename shown

---

## Supported File Types

| Type | Extension | Best For |
|------|-----------|----------|
| ✅ Markdown | `.md` | Policy documents with formatting |
| ✅ Text | `.txt` | Simple text policies |
| ✅ Word | `.docx` | Microsoft Word documents |
| ✅ PDF | `.pdf` | PDF policy documents |

**Not Supported:** .doc, .html, .rtf, images, executables

---

## Common Tasks

### Upload Multiple Templates

**Scenario:** You have 5 policy files to upload

**Steps:**
```
1. Click "📤 Upload Template"
2. Select first file → Wait for success
3. Click "📤 Upload Template" again
4. Select second file → Wait for success
5. Repeat for remaining files
6. All templates now in list
7. Edit each to set correct control numbers
```

### Update Control Number After Upload

**Scenario:** Template uploaded with default A.0.0, need to change to A.5.1

**Steps:**
```
1. Find uploaded template in list
2. Click "Edit" button
3. Change Control field: A.0.0 → A.5.1
4. Change Version if needed: v1.0 → v1.2
5. Click "Save"
6. Control number updated
```

### Replace Template Content

**Scenario:** You have new version of template file

**Steps:**
```
1. Find existing template in list
2. Click "Edit" button
3. Click "📄 Load from file" button
4. Select new file
5. Content replaced in editor
6. Update Version: v1.0 → v2.0
7. Click "Save"
```

### Review Before Upload

**Scenario:** Want to check content before creating template

**Steps:**
```
1. Click "+ Add Template"
2. Click "📄 Load from file"
3. Select file
4. Content appears in editor
5. Review content
6. Make any edits needed
7. Fill in Title, Control, Version
8. Click "Save"
```

---

## Tips & Best Practices

### Naming
✅ **Good filenames:**
- `information_security_policy.md`
- `A.5.1_IS_Policy.md`
- `backup_policy_v2.txt`

❌ **Avoid:**
- `policy.md` (too generic)
- `untitled.txt` (not descriptive)
- `temp.docx` (unclear purpose)

### Control Numbers
After uploading:
1. Check ISO 27001:2022 control mapping
2. Update control number to match
3. Common controls:
   - A.5.1 = Information Security Policy
   - A.5.33 = Incident Response
   - A.8.3 = Backup

### Versions
- Start with `v1.0` for new templates
- Increment for updates: `v1.1`, `v1.2`
- Major changes: `v2.0`

### Content
- Markdown files work best (formatted)
- Use clear headings and structure
- Include placeholders for organization-specific info
- Example: `{{organization_name}}`, `{{industry}}`

---

## Troubleshooting

### "Invalid file type" Error
**Problem:** Uploaded unsupported file
**Solution:** 
- Check file extension (.md, .txt, .docx, .pdf only)
- Save file in supported format
- Try again

### "Failed to upload template" Error
**Problem:** Network or server error
**Solution:**
- Check internet connection
- Try again in a few seconds
- If persists, contact support

### Template Not Appearing
**Problem:** Upload succeeded but template missing
**Solution:**
- Refresh page
- Check Templates tab
- Look for success message
- If missing, upload again

### Content Not Loading
**Problem:** Clicked "Load from file" but nothing happens
**Solution:**
- Check file size (very large files may be slow)
- Try selecting file again
- Ensure file is readable
- Try different file format

### Uploaded Badge Not Showing
**Problem:** Template uploaded but no green badge
**Solution:**
- This is normal for manually created templates
- Only file uploads get the badge
- Template still works the same

---

## Frequently Asked Questions

**Q: Can I upload multiple files at once?**
A: Not yet. Upload one file at a time.

**Q: What happens to the original file?**
A: The original file is not stored. Only the content is saved to the database.

**Q: Can I download a template after uploading?**
A: Not yet. You can view/edit content in the modal.

**Q: Are uploaded templates different from manual ones?**
A: No, they work exactly the same. The badge just shows it came from a file.

**Q: Can I edit uploaded content?**
A: Yes! Click "Edit" and modify the content in the textarea.

**Q: Is there a file size limit?**
A: Not currently, but very large files (100MB+) may be slow.

**Q: Can I upload images?**
A: No, only text-based policy documents (.md, .txt, .docx, .pdf).

**Q: What if my Word doc has images?**
A: Images may not display correctly. Best to use Markdown or text files.

**Q: Can users see which templates were uploaded?**
A: No, the upload badge only shows in the Admin panel.

**Q: Do uploaded templates count toward usage?**
A: Yes, usage counter increases when template is used to generate policies.

---

## Success Indicators

You'll know it worked when you see:

✅ **Success message:** "Template '[name]' uploaded successfully!"
✅ **Green badge:** "📤 Uploaded" next to template title
✅ **File info:** "File: [filename]" in template details
✅ **Template in list:** New template appears at top
✅ **Edit works:** Can click "Edit" and see content

---

## Example Workflow

### Real Example: Uploading ISO 27001 Policies

**Scenario:** You have 5 ISO 27001 policy files to add to the system

**Files:**
1. `information_security_policy.md`
2. `access_control_policy.md`
3. `incident_response_plan.md`
4. `backup_policy.md`
5. `data_protection_policy.md`

**Process:**

```
Step 1: Upload All Files (5 minutes)
  ├─ Click "📤 Upload Template"
  ├─ Select information_security_policy.md
  ├─ Wait for "Template 'information_security_policy' uploaded successfully!"
  ├─ Repeat for remaining 4 files
  └─ All 5 templates now in system

Step 2: Update Control Numbers (10 minutes)
  ├─ Edit "information_security_policy"
  │   ├─ Control: A.0.0 → A.5.1
  │   ├─ Version: v1.0 → v1.2 (if needed)
  │   └─ Save
  ├─ Edit "access_control_policy"
  │   ├─ Control: A.0.0 → A.9.1
  │   └─ Save
  ├─ Edit "incident_response_plan"
  │   ├─ Control: A.0.0 → A.5.33
  │   └─ Save
  ├─ Edit "backup_policy"
  │   ├─ Control: A.0.0 → A.8.3
  │   └─ Save
  └─ Edit "data_protection_policy"
      ├─ Control: A.0.0 → A.8.2
      └─ Save

Step 3: Verify (2 minutes)
  ├─ Check all 5 templates in list
  ├─ Each has green "📤 Uploaded" badge
  ├─ Each has correct control number
  └─ Ready for use in policy generation

Total Time: ~17 minutes for 5 templates
```

---

## Summary

### Quick Checklist
- [ ] Navigate to Admin → Templates
- [ ] Click "📤 Upload Template"
- [ ] Select .md, .txt, .docx, or .pdf file
- [ ] Wait for success message
- [ ] Template appears with green badge
- [ ] Edit to set control number (if needed)
- [ ] Template ready for use

### Key Points
1. **Fast**: One-click upload
2. **Easy**: Automatic template creation
3. **Flexible**: Edit content before/after
4. **Organized**: Green badge shows uploaded templates
5. **Practical**: Import existing policy documents

**Need help?** Contact your system administrator or refer to the full documentation.

---

*Admin Guide Version: 1.0*
*Last Updated: January 7, 2025*
*For: ISO 27001 Policy Generator Admin Panel*
