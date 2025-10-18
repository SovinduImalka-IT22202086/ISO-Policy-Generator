/**
 * seed-audit.js
 * Non-destructive script: if MongoDB is available and AuditTrail model is present,
 * ensure an index exists on timestamp and action to support query performance.
 * Safe to run multiple times.
 */

(async () => {
  try {
    const mongoose = require('mongoose');
    const { connectDB } = require('../src/config/database');
    await connectDB();

    let AuditTrail = null;
    try {
      AuditTrail = require('../src/models/AuditTrail');
    } catch (e) {
      console.log('AuditTrail model not available, nothing to seed.');
    }

    if (!AuditTrail || !AuditTrail.collection) {
      console.log('No AuditTrail.collection available - skipping index creation.');
      process.exit(0);
    }

    // create indexes if not present
    const coll = AuditTrail.collection;
    console.log('Ensuring indexes on audit_trail collection...');
    await coll.createIndex({ timestamp: -1 });
    await coll.createIndex({ action: 1 });
    console.log('Indexes ensured.');
    process.exit(0);
  } catch (err) {
    console.error('seed-audit failed', err && (err.message || err));
    process.exit(1);
  }
})();
