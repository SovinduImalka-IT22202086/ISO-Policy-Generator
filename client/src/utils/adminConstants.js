// 6. adminConstants.js - Admin-specific constants
// Location: client/src/utils/adminConstants.js
// ============================================
export const ADMIN_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
  AUDITOR: 'auditor'
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended'
};

export const ORG_PLANS = {
  FREE: 'free',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
};

export const AUDIT_ACTIONS = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  VIEW: 'view',
  DOWNLOAD: 'download',
  LOGIN: 'login',
  LOGOUT: 'logout'
};

export const PERMISSIONS = {
  [ADMIN_ROLES.OWNER]: ['*'], // All permissions
  [ADMIN_ROLES.ADMIN]: [
    'users.view',
    'users.create',
    'users.update',
    'users.delete',
    'orgs.view',
    'orgs.update',
    'templates.view',
    'templates.create',
    'templates.update',
    'templates.delete',
    'audit.view',
    'settings.view',
    'settings.update'
  ],
  [ADMIN_ROLES.EDITOR]: [
    'policies.create',
    'policies.update',
    'policies.delete',
    'templates.view',
    'orgs.view'
  ],
  [ADMIN_ROLES.VIEWER]: [
    'policies.view',
    'templates.view',
    'orgs.view'
  ],
  [ADMIN_ROLES.AUDITOR]: [
    'policies.view',
    'templates.view',
    'orgs.view',
    'audit.view'
  ]
};

export const hasPermission = (userRole, permission) => {
  const permissions = PERMISSIONS[userRole] || [];
  return permissions.includes('*') || permissions.includes(permission);
};