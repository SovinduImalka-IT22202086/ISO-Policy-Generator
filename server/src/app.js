
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

// Route modules (CommonJS)
const authRoutes = require('./routes/auth');
const templatesRoutes = require('./routes/templates');
const recommendationsRoutes = require('./routes/recommendations');
const organizationRoutes = require('./routes/organization');
const adminRoutes = require('./routes/admin');
const downloadsRoutes = require('./routes/downloads');
const documentsRoutes = require('./routes/documents');
const settingsRoutes = require('./routes/settings');
const userFilesRoutes = require('./routes/userFiles');

const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Tenant guard: resolves current organization (DB-first, file-fallback) and attaches to req.organization
const tenantGuard = require('./middleware/tenantGuard');
app.use(tenantGuard);

// Health check
app.get('/api/health', (req, res) => {
	const dbState = mongoose.connection.readyState; // 0 = disconnected, 1 = connected
	res.json({ status: 'ok', dbState });
});

// Mount API routes under /v1 so client proxy to /v1 works
app.use('/v1/auth', authRoutes);
app.use('/v1/templates', templatesRoutes);
app.use('/v1/recommendations', recommendationsRoutes);
app.use('/v1/organization', organizationRoutes);
app.use('/v1/admin', adminRoutes);
app.use('/v1/downloads', downloadsRoutes);
app.use('/v1/documents', documentsRoutes);
app.use('/v1/settings', settingsRoutes);
app.use('/v1/user-files', userFilesRoutes);

// Basic 404 for /v1 root
app.get('/v1', (req, res) => {
	res.status(200).json({ message: 'API root. Use /v1/auth, /v1/templates, etc.' });
});

// Error handler (mounted from middleware)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;
