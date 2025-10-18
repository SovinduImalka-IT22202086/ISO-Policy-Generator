#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../src/data');
const usersPath = path.join(DATA_DIR, 'users.json');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function seed() {
  ensureDir(DATA_DIR);
  if (fs.existsSync(usersPath)) {
    console.log('users.json already exists — skipping seed.');
    return;
  }

  const users = [
    {
      id: 'u-admin',
      name: 'Administrator',
      email: 'admin@local.com',
      role: 'admin',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: `u-${Date.now()}`,
      name: 'Demo Viewer',
      email: 'viewer@local.com',
      role: 'viewer',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
  ];

  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
  console.log('Seeded users.json with default users.');
}

seed();
