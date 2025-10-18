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

function checkUploadedFiles() {
  const templates = readTemplates();
  
  // Get actual files in uploads directory
  const actualFiles = fs.existsSync(UPLOADS_DIR) ? fs.readdirSync(UPLOADS_DIR) : [];
  
  console.log('\n' + '='.repeat(70));
  console.log('📂 FILES IN UPLOADS FOLDER');
  console.log('='.repeat(70));
  console.log(`Total files in server/src/uploads: ${actualFiles.length}\n`);
  actualFiles.forEach((file, i) => {
    console.log(`${i + 1}. ${file}`);
  });

  console.log('\n' + '='.repeat(70));
  console.log('📋 TEMPLATES IN DATABASE');
  console.log('='.repeat(70));
  console.log(`Total templates in database: ${templates.length}\n`);

  const missing = [];
  const present = [];

  templates.forEach((tpl, i) => {
    const hasExtractedFile = tpl.extractedTextFile;
    const hasOriginalFile = tpl.originalFile;
    const hasFileName = tpl.fileName;
    
    console.log(`${i + 1}. ${tpl.title || tpl.id}`);
    console.log(`   ID: ${tpl.id}`);
    console.log(`   FileName: ${hasFileName || 'N/A'}`);
    console.log(`   FileType: ${tpl.fileType || 'N/A'}`);
    console.log(`   OriginalFile: ${hasOriginalFile || 'N/A'}`);
    console.log(`   ExtractedTextFile: ${hasExtractedFile || 'N/A'}`);
    
    if (hasExtractedFile) {
      const exists = actualFiles.includes(hasExtractedFile);
      console.log(`   Status: ${exists ? '✅ File exists' : '❌ File missing'}`);
      
      if (exists) {
        present.push(tpl.title);
      } else {
        missing.push({
          title: tpl.title,
          id: tpl.id,
          extractedTextFile: hasExtractedFile
        });
      }
    } else {
      console.log(`   Status: ⚠️  No file reference in database`);
    }
    console.log('');
  });

  console.log('='.repeat(70));
  console.log('📊 SUMMARY');
  console.log('='.repeat(70));
  console.log(`Templates in Database: ${templates.length}`);
  console.log(`Physical Files in Uploads: ${actualFiles.length}`);
  console.log(`Templates with Files Present: ${present.length}`);
  console.log(`Templates with Missing Files: ${missing.length}`);
  
  if (missing.length > 0) {
    console.log('\n⚠️  TEMPLATES WITH MISSING FILES:');
    console.log('='.repeat(70));
    missing.forEach((item, i) => {
      console.log(`${i + 1}. ${item.title}`);
      console.log(`   Expected: ${item.extractedTextFile}`);
    });
  }

  console.log('\n' + '='.repeat(70));
  console.log('💡 DIAGNOSIS');
  console.log('='.repeat(70));
  
  if (missing.length > 0) {
    console.log('❌ ISSUE FOUND: Some templates are in the database but their files are missing!');
    console.log('');
    console.log('POSSIBLE CAUSES:');
    console.log('1. Files were uploaded before the save logic was implemented');
    console.log('2. Files were manually deleted from the uploads folder');
    console.log('3. Upload process failed to save files but created database entries');
    console.log('');
    console.log('SOLUTION:');
    console.log('Re-upload the missing files through the Template Management UI.');
    console.log('The new upload process will save both original and extracted files.');
  } else if (templates.length > actualFiles.length) {
    console.log('⚠️  More templates than files - some templates may not have files saved.');
  } else {
    console.log('✅ All templates have their files properly saved!');
  }
  
  console.log('='.repeat(70));
}

checkUploadedFiles();
