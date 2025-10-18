/**
 * seed-orgs.js
 * Non-destructive: reads `server/src/data/orgs.json` (if present) to seed MongoDB organizations collection,
 * or seeds a default organization if none present. Safe to run multiple times.
 */

(async () => {
  try {
    const { connectDB } = require('../src/config/database');
    await connectDB();
    const mongoose = require('mongoose');
    let Org = null;
    try {
      Org = require('../src/models/Organization');
    } catch (e) {
      console.log('Organization model not available - skipping seed.');
    }

    if (!Org || !Org.collection) {
      console.log('No Organization.collection - skipping seed.');
      process.exit(0);
    }

    const count = await Org.countDocuments();
    if (count && count > 0) {
      console.log('Organizations collection already populated, skipping seed.');
      process.exit(0);
    }

    // Try to load file-backed orgs
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.resolve(__dirname, '..', 'src', 'data', 'orgs.json');
    let seedOrgs = [];
    if (fs.existsSync(dataPath)) {
      try { seedOrgs = JSON.parse(fs.readFileSync(dataPath, 'utf8') || '[]') || []; } catch (e) { seedOrgs = []; }
    }

    if (!Array.isArray(seedOrgs) || seedOrgs.length === 0) {
      seedOrgs = [
        { organizationName: 'Demo Company', name: 'Demo Company', industry: 'Software', size: '1-10', contactEmail: 'info@demo.local', createdAt: new Date().toISOString() }
      ];
    }

    console.log('Seeding organizations...');
    for (const o of seedOrgs) {
      try { await Org.create(o); } catch (e) { console.warn('Failed to create org', e && e.message); }
    }

    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error('seed-orgs failed', err && (err.message || err));
    process.exit(1);
  }
})();
