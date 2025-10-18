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

function writeTemplates(arr) {
  try {
    fs.writeFileSync(TPL_FILE, JSON.stringify(arr, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to write templates file', err.message);
    return false;
  }
}

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/\s+v\d+\.\d+$/i, '') // Remove version like "v1.0"
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function linkFilesToTemplates() {
  const templates = readTemplates();
  const actualFiles = fs.existsSync(UPLOADS_DIR) ? fs.readdirSync(UPLOADS_DIR) : [];
  
  console.log('\n' + '='.repeat(70));
  console.log('🔗 LINKING FILES TO TEMPLATES');
  console.log('='.repeat(70));
  console.log(`Templates in database: ${templates.length}`);
  console.log(`Files in uploads folder: ${actualFiles.length}\n`);

  let linkedCount = 0;
  let updatedTemplates = [...templates];

  updatedTemplates.forEach((tpl, index) => {
    const normalizedTitle = normalizeTitle(tpl.title || '');
    
    // Find matching file
    const matchingFile = actualFiles.find(file => {
      const fileNameWithoutExt = file.replace(/_\d+\.txt$/, ''); // Remove timestamp and .txt
      const normalizedFileName = normalizeTitle(fileNameWithoutExt);
      return normalizedFileName === normalizedTitle;
    });

    if (matchingFile) {
      console.log(`✅ Match found:`);
      console.log(`   Template: ${tpl.title}`);
      console.log(`   File: ${matchingFile}`);
      
      // Extract original filename without timestamp
      const baseFileName = matchingFile.replace(/_\d+\.txt$/, '');
      const timestamp = matchingFile.match(/_(\d+)\.txt$/)?.[1];
      
      // Update template with file metadata
      updatedTemplates[index] = {
        ...tpl,
        fileName: `${baseFileName}.docx`, // Assume original was .docx
        fileType: '.docx',
        extractedTextFile: matchingFile,
        uploadedAt: tpl.uploadedAt || new Date(parseInt(timestamp || Date.now())).toISOString()
      };
      
      linkedCount++;
      console.log('');
    } else {
      console.log(`⚠️  No file found for: ${tpl.title}`);
    }
  });

  console.log('='.repeat(70));
  console.log(`📊 RESULTS: ${linkedCount} templates linked to files`);
  console.log('='.repeat(70));

  if (linkedCount > 0) {
    console.log('\n💾 Saving updated templates.json...');
    const success = writeTemplates(updatedTemplates);
    
    if (success) {
      console.log('✅ Successfully updated templates.json!');
      console.log('\n📋 Updated Templates:');
      updatedTemplates
        .filter(t => t.extractedTextFile)
        .forEach((t, i) => {
          console.log(`${i + 1}. ${t.title}`);
          console.log(`   ExtractedTextFile: ${t.extractedTextFile}`);
        });
    } else {
      console.log('❌ Failed to update templates.json');
    }
  } else {
    console.log('\n⚠️  No matches found. Files may have different naming patterns.');
  }

  console.log('\n' + '='.repeat(70));
}

linkFilesToTemplates();
