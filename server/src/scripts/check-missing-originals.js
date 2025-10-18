const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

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

function checkMissingOriginalFiles() {
  const templates = readTemplates();
  console.log(`\n📋 Checking ${templates.length} templates for missing original files...\n`);

  const missing = [];
  const existing = [];

  templates.forEach((tpl, index) => {
    const hasFileName = tpl.fileName;
    const hasFileType = tpl.fileType;
    const hasOriginalFile = tpl.originalFile;
    const hasExtractedTextFile = tpl.extractedTextFile;

    console.log(`${index + 1}. ${tpl.title || tpl.id}`);
    console.log(`   File: ${hasFileName || 'N/A'}`);
    console.log(`   Type: ${hasFileType || 'N/A'}`);
    
    if (hasOriginalFile) {
      const originalPath = path.join(UPLOADS_DIR, hasOriginalFile);
      const fileExists = fs.existsSync(originalPath);
      console.log(`   Original File: ${hasOriginalFile} ${fileExists ? '✅' : '❌ MISSING'}`);
      
      if (!fileExists) {
        missing.push({
          title: tpl.title,
          id: tpl.id,
          fileName: tpl.fileName,
          fileType: tpl.fileType,
          originalFile: tpl.originalFile
        });
      } else {
        existing.push(tpl.title);
      }
    } else {
      console.log(`   Original File: ❌ NOT RECORDED IN DATABASE`);
      missing.push({
        title: tpl.title,
        id: tpl.id,
        fileName: tpl.fileName,
        fileType: tpl.fileType,
        originalFile: 'Not saved'
      });
    }

    if (hasExtractedTextFile) {
      const extractedPath = path.join(UPLOADS_DIR, hasExtractedTextFile);
      const fileExists = fs.existsSync(extractedPath);
      console.log(`   Extracted Text: ${hasExtractedTextFile} ${fileExists ? '✅' : '❌ MISSING'}`);
    }

    console.log('');
  });

  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Templates: ${templates.length}`);
  console.log(`With Original Files: ${existing.length}`);
  console.log(`Missing Original Files: ${missing.length}`);
  
  if (missing.length > 0) {
    console.log('\n⚠️  MISSING ORIGINAL FILES:');
    console.log('='.repeat(60));
    missing.forEach((item, i) => {
      console.log(`${i + 1}. ${item.title}`);
      console.log(`   ID: ${item.id}`);
      console.log(`   Expected File: ${item.fileName || 'Unknown'}`);
      console.log(`   Type: ${item.fileType || 'Unknown'}`);
      console.log('');
    });

    console.log('\n💡 RECOMMENDATION:');
    console.log('='.repeat(60));
    console.log('The original files for these templates are not stored in the uploads folder.');
    console.log('To store them, you have two options:');
    console.log('');
    console.log('Option 1: Re-upload through the UI');
    console.log('  - Use the Admin Dashboard > Templates > Add Template');
    console.log('  - Upload the same files again');
    console.log('  - This will save both original and extracted text');
    console.log('');
    console.log('Option 2: Keep only extracted text');
    console.log('  - Current setup already has extracted text (.txt files)');
    console.log('  - Original files are optional for functionality');
    console.log('  - Only needed if you want to download/view original formats');
    console.log('');
  } else {
    console.log('\n✅ All templates have their original files saved!');
  }

  console.log('='.repeat(60));
}

checkMissingOriginalFiles();
