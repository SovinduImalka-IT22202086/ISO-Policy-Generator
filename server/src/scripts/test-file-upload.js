const fs = require('fs');
const path = require('path');

// Test file upload functionality
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

console.log('Testing file upload functionality...');
console.log(`UPLOADS_DIR: ${UPLOADS_DIR}`);
console.log(`Exists: ${fs.existsSync(UPLOADS_DIR)}`);

// Ensure directory exists
try {
	fs.mkdirSync(UPLOADS_DIR, { recursive: true });
	console.log('✅ Directory created/verified');
} catch (err) {
	console.error('❌ Failed to create directory:', err.message);
}

// Test writing a file
const testFile = path.join(UPLOADS_DIR, `test_${Date.now()}.txt`);
try {
	fs.writeFileSync(testFile, 'This is a test file', 'utf8');
	console.log(`✅ Test file created: ${testFile}`);
	
	// Verify file exists
	if (fs.existsSync(testFile)) {
		console.log('✅ File exists and can be read');
		const content = fs.readFileSync(testFile, 'utf8');
		console.log(`   Content: "${content}"`);
		
		// Clean up
		fs.unlinkSync(testFile);
		console.log('✅ Test file deleted');
	}
} catch (err) {
	console.error('❌ Failed to write test file:', err.message);
}

// List files in uploads directory
try {
	const files = fs.readdirSync(UPLOADS_DIR);
	console.log(`\n📁 Files in uploads directory: ${files.length}`);
	files.forEach(file => console.log(`   - ${file}`));
} catch (err) {
	console.error('❌ Failed to list files:', err.message);
}
