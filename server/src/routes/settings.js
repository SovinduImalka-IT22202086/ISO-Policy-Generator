const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { authenticate } = require('../middleware/auth');

// Centralized email normalization (matches otpService and auth.js)
function normalizeEmail(email) {
  if (!email || typeof email !== 'string') return email;
  let normalized = email.toLowerCase().trim();
  // Handle admin@local variant -> admin@local.com
  if (normalized === 'admin@local') {
    normalized = 'admin@local.com';
  }
  return normalized;
}

// Get organization/user account details
router.get('/account', authenticate, async (req, res) => {
  try {
    const actor = req.user || {};
    const rawEmail = actor.email;
    const userEmail = normalizeEmail(rawEmail);

    console.log('[Settings Account] ========================================');
    console.log('[Settings Account] Full req.user object:', JSON.stringify(actor, null, 2));
    console.log('[Settings Account] Raw email:', rawEmail, '→ Normalized:', userEmail);

    if (!userEmail) {
      console.log('[Settings Account] ERROR: No email found in req.user!');
      return res.status(400).json({ message: 'User email not found' });
    }

    // Try to get user from DB
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }

    let userDetails = null;
    if (UserModel && typeof UserModel.findOne === 'function') {
      userDetails = await UserModel.findOne({ email: userEmail }).lean();
      console.log('[Settings Account] DB lookup result:', userDetails ? 'Found' : 'Not found');
    }

    // Fallback to file-based user store
    if (!userDetails) {
      const fs = require('fs');
      const path = require('path');
      const DATA_DIR = path.resolve(__dirname, '../data');
      const usersPath = path.join(DATA_DIR, 'users.json');
      
      if (fs.existsSync(usersPath)) {
        const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
        console.log('[Settings Account] Checking file-backed users:', usersData.map(u => u.email));
        // Normalize stored emails for comparison
        userDetails = usersData.find(u => normalizeEmail(u.email) === userEmail);
        console.log('[Settings Account] File lookup result:', userDetails ? 'Found' : 'Not found');
      }
    }

    if (!userDetails) {
      console.log('[Settings Account] ERROR: User not found for email:', userEmail);
      console.log('[Settings Account] ========================================');
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('[Settings Account] SUCCESS: Found user:', userDetails.name, '/', userDetails.email);
    console.log('[Settings Account] ========================================');

    // Return user details (excluding sensitive data)
    const responseData = {
      email: userDetails.email,
      name: userDetails.name || '',
      organizationName: userDetails.organizationName || '',
      jobTitle: userDetails.jobTitle || '',
      roles: userDetails.roles || ['user'],
      status: userDetails.status || 'active',
      createdAt: userDetails.createdAt || null,
      lastLogin: userDetails.lastLogin || null
    };

    res.json(responseData);
  } catch (error) {
    console.error('Get account details error:', error);
    res.status(500).json({ message: 'Failed to fetch account details' });
  }
});

// Get organization activity/audit logs (user-specific only)
router.get('/activity', authenticate, async (req, res) => {
  try {
    const actor = req.user || {};
    const rawEmail = actor.email;
    const userEmail = normalizeEmail(rawEmail);

    if (!userEmail) {
      return res.status(400).json({ message: 'User email not found' });
    }

    // Try to get audit logs from DB
    let AuditModel = null;
    try { AuditModel = require('../models/AuditTrail'); } catch (e) { AuditModel = null; }

    let activities = [];

    if (AuditModel && typeof AuditModel.find === 'function') {
      // Get audit logs for this user only (actions performed BY this user)
      // Only show activities where the current user is the actor
      const logs = await AuditModel.find({
        'actor.email': userEmail
      })
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

      activities = logs.map(log => ({
        id: log._id,
        action: log.action,
        description: log.details || log.action,
        timestamp: log.timestamp,
        status: log.status || 'info'
      }));
    }

    // Fallback to file-based activity store
    if (activities.length === 0) {
      const fs = require('fs');
      const path = require('path');
      const DATA_DIR = path.resolve(__dirname, '../data');
      const activityPath = path.join(DATA_DIR, 'activity.json');
      
      if (fs.existsSync(activityPath)) {
        const activityData = JSON.parse(fs.readFileSync(activityPath, 'utf8'));
        // Filter activities for current user only (actions performed BY this user)
        activities = activityData
          .filter(a => {
            if (!a.action || !a.time) return false;
            // Only show activities where the actor is the current user (normalize emails for comparison)
            if (a.actor && normalizeEmail(a.actor.email) === userEmail) return true;
            // Fallback for old format without actor
            if (!a.actor && normalizeEmail(a.email) === userEmail) return true;
            return false;
          })
          .slice(0, 100)
          .map((a, idx) => ({
            id: idx + 1,
            action: a.action,
            description: a.details || a.action,
            timestamp: a.time,
            status: a.status || 'info'
          }));
      }
    }

    res.json({ activities });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({ message: 'Failed to fetch activity logs' });
  }
});

// Change password
router.post('/password/change', authenticate, async (req, res) => {
  try {
    const actor = req.user || {};
    const rawEmail = actor.email;
    const userEmail = normalizeEmail(rawEmail);
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    // Validation
    if (!userEmail) {
      return res.status(400).json({ message: 'User email not found' });
    }

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ message: 'All password fields are required' });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Get user from DB
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }

    let userDoc = null;
    let useDB = false;

    if (UserModel && typeof UserModel.findOne === 'function') {
      userDoc = await UserModel.findOne({ email: userEmail });
      useDB = !!userDoc;
    }

    // Fallback to file-based user store
    const fs = require('fs');
    const path = require('path');
    const DATA_DIR = path.resolve(__dirname, '../data');
    const usersPath = path.join(DATA_DIR, 'users.json');
    
    let usersData = [];
    let userIndex = -1;

    if (!useDB) {
      if (fs.existsSync(usersPath)) {
        usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
        // Normalize emails for comparison
        userIndex = usersData.findIndex(u => normalizeEmail(u.email) === userEmail);
        if (userIndex !== -1) {
          userDoc = usersData[userIndex];
        }
      }
    }

    if (!userDoc) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    if (!userDoc.password) {
      return res.status(400).json({ message: 'No password set for this account' });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, userDoc.password);
    
    if (!isValidPassword) {
      // Log failed attempt
      try {
        let AuditModel = require('../models/AuditTrail');
        if (AuditModel && typeof AuditModel.create === 'function') {
          await AuditModel.create({
            timestamp: new Date(),
            actor: { email: userEmail },
            action: 'password.change.failed',
            status: 'error',
            details: 'Invalid current password'
          });
        }
      } catch (e) { /* ignore audit error */ }

      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in DB or file
    if (useDB) {
      userDoc.password = hashedPassword;
      await userDoc.save();
    } else if (userIndex !== -1) {
      usersData[userIndex].password = hashedPassword;
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(usersPath, JSON.stringify(usersData, null, 2), 'utf8');
    }

    // Log successful password change
    try {
      let AuditModel = require('../models/AuditTrail');
      if (AuditModel && typeof AuditModel.create === 'function') {
        await AuditModel.create({
          timestamp: new Date(),
          actor: { email: userEmail },
          action: 'password.change.success',
          status: 'success',
          details: 'Password updated successfully'
        });
      } else {
        // Fallback to file-based audit
        const activityPath = path.join(DATA_DIR, 'activity.json');
        let activities = [];
        if (fs.existsSync(activityPath)) {
          activities = JSON.parse(fs.readFileSync(activityPath, 'utf8'));
        }
        activities.unshift({
          action: 'password.change.success',
          time: new Date().toISOString(),
          status: 'success',
          details: `Password changed for ${userEmail}`
        });
        fs.writeFileSync(activityPath, JSON.stringify(activities, null, 2), 'utf8');
      }
    } catch (e) { 
      console.error('Failed to log password change:', e);
    }

    res.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Failed to change password' });
  }
});

// Get organization file stats (generated and downloaded counts)
router.get('/org-files-stats', authenticate, async (req, res) => {
  try {
    const orgId = req.user?.tenantId || req.organization?.id || 'default';
    
    let UserFile = null;
    try { UserFile = require('../models/UserFile'); } catch (e) { UserFile = null; }

    let generatedCount = 0;
    let downloadedCount = 0;

    if (UserFile && typeof UserFile.countDocuments === 'function') {
      generatedCount = await UserFile.countDocuments({ orgId, kind: 'generated' });
      downloadedCount = await UserFile.countDocuments({ orgId, kind: 'downloaded' });
    }

    res.json({
      success: true,
      data: {
        generatedCount,
        downloadedCount,
        totalCount: generatedCount + downloadedCount
      }
    });
  } catch (error) {
    console.error('Get org files stats error:', error);
    res.status(500).json({ message: 'Failed to fetch file statistics' });
  }
});

module.exports = router;
