# ISO 27001 Policy Generator - Application Workflow

## Overview
The application follows a linear workflow:
```
Account → Organization → Calculation → Output → Download
```

---

## 1. Account (Authentication & User Creation)

### Frontend Flow
- **Entry Point**: `/auth/signup` or `/auth/login`
- **Components**: 
  - `client/src/components/auth/SignUp.jsx`
  - `client/src/components/auth/Login.jsx`
  - `client/src/components/auth/OTPVerify.jsx`

### Backend Flow
- **Routes**: `server/src/routes/auth.js`
- **Endpoints**:
  - `POST /v1/auth/signup` - Create new user account
  - `POST /v1/auth/otp/start` - Admin OTP login
  - `POST /v1/auth/otp/start-public` - Public user OTP login
  - `POST /v1/auth/otp/verify` - Verify OTP and generate token
  - `GET /v1/auth/me` - Get current user profile

### Services
- **OTP Service**: `server/src/services/otpService.js`
  - `generate()` - Create 6-digit OTP
  - `store(email, code, expiresAt)` - Persist OTP (DB or file)
  - `verify(email, code)` - Validate OTP

### Data Models
- **User Model**: `server/src/models/User.js`
  - Fields: email, name, password (hashed), organizationName, roles, status
  - Storage: MongoDB (or file fallback `server/src/data/users.json`)

### Process
1. User enters email/password → `POST /v1/auth/signup`
2. Server creates User record (DB-first)
3. OTP generated and sent via email (or returned for dev)
4. User enters OTP → `POST /v1/auth/otp/verify`
5. Server validates OTP and returns JWT token
6. Client stores token in localStorage
7. User redirected to `/dashboard`

---

## 2. Organization (Profile Setup)

### Frontend Flow
- **Entry Point**: `/organization` (after login) or onboarding flow
- **Components**:
  - `client/src/pages/OrganizationPage.jsx`
  - `client/src/components/organization/OrganizationForm.jsx`
  - `client/src/components/organization/IndustrySelector.jsx`
  - `client/src/components/organization/RegulationPicker.jsx`

### Backend Flow
- **Routes**: `server/src/routes/organization.js`
- **Endpoints**:
  - `POST /v1/organization` - Create/update organization profile
  - `GET /v1/organization/stats` - Get org statistics
  - `GET /v1/organization/activity` - Get recent activity

### Context & State
- **OrganizationContext**: `client/src/context/OrganizationContext.jsx`
  - Manages organization state across app
  - `updateOrganization(data)` - Persist to backend

### Data Models
- **Organization Model**: `server/src/models/Organization.js`
  - Fields: organizationName, name, industry, size, contactEmail, contactPersonName, phone, meta
  - Storage: MongoDB (or file fallback `server/src/data/orgs.json`)

### Middleware
- **Tenant Guard**: `server/src/middleware/tenantGuard.js`
  - Resolves current organization from:
    1. `x-organization` header
    2. `req.user.organizationName`
    3. Query/body parameters
  - Attaches `req.organization` to all requests

### Process
1. User fills organization form (name, industry, size, contact details)
2. Submit → `POST /v1/organization`
3. Server creates Organization record (DB-first)
4. tenantGuard middleware attaches org to all subsequent requests
5. OrganizationContext updates local state
6. User redirected to `/assessment`

---

## 3. Calculation (Assessment & Recommendations)

### Assessment Flow

#### Frontend
- **Entry Point**: `/assessment`
- **Components**:
  - `client/src/pages/AssessmentPage.jsx`
  - `client/src/components/assessment/*`

#### Backend
- **Routes**: `server/src/routes/organization.js`
- **Endpoints**:
  - `POST /v1/organization/responses` - Submit assessment answers
  - `GET /v1/organization/responses/:id` - Retrieve stored response

#### Data Models
- **Response Model**: `server/src/models/Response.js`
  - Fields: response_id, questionnaire_id, answers, createdAt
  - Storage: MongoDB (or file fallback `server/src/data/assessments.json`)

#### Process
1. User answers security questionnaire
2. Submit → `POST /v1/organization/responses`
3. Server stores responses (DB-first)
4. Returns response_id
5. Triggers recommendation calculation

### Recommendation Flow

#### Frontend
- **Entry Point**: `/recommendations`
- **Components**:
  - `client/src/pages/RecommendationsPage.jsx`
  - `client/src/components/recommendations/RecommendationList.jsx`
  - `client/src/components/recommendations/ControlCard.jsx`

#### Backend
- **Routes**: `server/src/routes/recommendations.js`
- **Controller**: `server/src/controllers/recommendationController.js`
- **Endpoints**:
  - `POST /v1/recommendations/run` - Generate recommendations
  - `GET /v1/recommendations/latest` - Get most recent
  - `GET /v1/recommendations` - List all recommendations

#### Data Models
- **Recommendation Model**: `server/src/models/Recommendation.js`
  - Fields: id, org_id, response_id, recommendations (array), createdAt
  - Storage: MongoDB (or file fallback `server/src/data/recommendations.json`)

#### ML Engine (Optional)
- **ML Service**: `server/src/services/mlService.js`
- **Python Engine**: `ml-engine/predict.py` (if integrated)
- **Rule Engine**: `server/src/services/ruleEngine.js` (fallback)

#### Process
1. User completes assessment
2. System runs recommendation engine
3. Based on answers → map to ISO 27001 controls
4. Generate list of applicable controls, templates, and guidance
5. Store recommendations (DB-first)
6. Display in UI with expandable control cards

---

## 4. Output (Document Generation)

### Frontend Flow
- **Entry Point**: `/policy-builder`
- **Components**:
  - `client/src/pages/PolicyBuilderPage.jsx`
  - `client/src/components/policy-builder/*`

### Backend Flow
- **Routes**: `server/src/routes/documents.js`
- **Controller**: `server/src/controllers/documentController.js`
- **Endpoints**:
  - `POST /v1/documents/render` - Generate document from template
  - `GET /v1/documents/history` - List generated documents
  - `GET /v1/documents/:id/preview` - Preview document content

### Services
- **Template Service**: `server/src/services/templateService.js`
  - `list()` - Get all templates
  - `getById(id)` - Fetch specific template
  - `render(template_id, variables)` - Apply variables to template
- **DOCX Service**: `server/src/services/docxService.js`
  - `create(options)` - Generate Word document buffer
- **PDF Service**: `server/src/services/pdfService.js`
  - `create(options)` - Generate PDF buffer

### Data Models
- **Template Model**: `server/src/models/Template.js`
  - Fields: id, title, content, control, version, usage, type, variables
  - Storage: MongoDB (or file fallback `server/src/data/templates.json`)
- **DocumentVersion Model**: `server/src/models/DocumentVersion.js`
  - Fields: document_version_id, template, variables, content, mime, size, createdAt
  - Storage: MongoDB (or file fallback `server/src/data/documents.json`)

### Template System
- **Templates Directory**: `templates/`
  - `templates/policies/*.md` - Policy templates
  - `templates/procedures/*.md` - Procedure templates
  - `templates/metadata/template_mappings.json` - Template reference map

### Process
1. User selects template from recommendations
2. System pre-fills variables from org profile
3. User customizes content/variables
4. Submit → `POST /v1/documents/render`
5. Server loads template (DB or file)
6. Apply variable substitution (`{{key}}`, `${key}`)
7. Generate document in requested format
8. Store DocumentVersion (DB-first)
9. Return document_version_id
10. Display preview in UI

---

## 5. Download (Export & Persistence)

### Frontend Flow
- **Entry Point**: `/downloads`
- **Components**:
  - `client/src/pages/DownloadsPage.jsx`
  - `client/src/components/downloads/*`

### Backend Flow
- **Routes**: `server/src/routes/downloads.js`
- **Controller**: `server/src/controllers/downloadController.js`
- **Endpoints**:
  - `POST /v1/downloads` - Create download package
  - `GET /v1/downloads` - List available downloads
  - `GET /v1/downloads/:id` - Download specific file

### Process
1. User navigates to `/downloads`
2. View list of generated documents
3. Click download → `GET /v1/downloads/:id`
4. Server retrieves DocumentVersion (DB or file)
5. Set appropriate headers (Content-Type, Content-Disposition)
6. Stream buffer to client
7. Browser prompts save dialog
8. User downloads PDF/DOCX

### Audit Trail
- **Audit Utility**: `server/src/utils/audit.js`
  - `recordAudit({ actor, action, entity, status, details })`
  - Logs all major actions (login, org create, document generate, download)
- **Audit Model**: `server/src/models/AuditTrail.js`
  - Storage: MongoDB (or file fallback `server/src/data/activity.json`)

---

## Complete End-to-End Flow

```
1. User signs up → Account created (User model)
2. User verifies OTP → JWT token issued
3. User logs in → Redirected to /dashboard
4. User fills organization form → Organization created
5. User completes assessment → Responses stored
6. System generates recommendations → Recommendation list created
7. User selects template → Document preview shown
8. User customizes & generates → DocumentVersion created
9. User downloads document → Audit logged
```

---

## Data Flow Architecture

### DB-First Pattern (All Models)
Every model follows this pattern:
```javascript
try {
  const Model = require('../models/ModelName');
  if (Model && typeof Model.method === 'function') {
    // Use MongoDB
    const result = await Model.create(data);
    return result;
  }
} catch (e) {
  // Fall through to file backup
}

// File-backed fallback
const arr = JSON.parse(fs.readFileSync('data/file.json'));
arr.push(data);
fs.writeFileSync('data/file.json', JSON.stringify(arr));
```

### Models Overview
| Model | Collection | File Fallback | Purpose |
|-------|-----------|---------------|---------|
| User | users | data/users.json | Account management |
| Organization | organizations | data/orgs.json | Tenant/org profiles |
| Response | responses | data/assessments.json | Assessment answers |
| Recommendation | recommendations | data/recommendations.json | Generated advice |
| Template | templates | data/templates.json | Policy/procedure templates |
| DocumentVersion | document_versions | data/documents.json | Generated documents |
| AuditTrail | audit_trail | data/activity.json | Action logging |
| Otp | otps | data/otps.json | OTP codes |

---

## API Endpoints Summary

### Authentication
- `POST /v1/auth/signup` - Create account
- `POST /v1/auth/otp/start` - Request OTP (admin)
- `POST /v1/auth/otp/start-public` - Request OTP (public)
- `POST /v1/auth/otp/verify` - Verify OTP
- `GET /v1/auth/me` - Get current user

### Organization
- `POST /v1/organization` - Create/update org
- `GET /v1/organization/stats` - Org statistics
- `GET /v1/organization/activity` - Recent activity

### Assessment
- `POST /v1/organization/responses` - Submit assessment
- `GET /v1/organization/responses/:id` - Get response

### Recommendations
- `POST /v1/recommendations/run` - Generate recommendations
- `GET /v1/recommendations/latest` - Latest recommendations
- `GET /v1/recommendations` - List all

### Documents
- `POST /v1/documents/render` - Generate document
- `GET /v1/documents/history` - List documents
- `GET /v1/documents/:id/preview` - Preview document

### Downloads
- `POST /v1/downloads` - Create download
- `GET /v1/downloads` - List downloads
- `GET /v1/downloads/:id` - Download file

### Templates
- `GET /v1/templates` - List templates
- `GET /v1/templates/:id` - Get template
- `POST /v1/templates` - Create template (admin)
- `PUT /v1/templates/:id` - Update template (admin)
- `DELETE /v1/templates/:id` - Delete template (admin)

### Admin
- `GET /v1/admin/users` - List users
- `GET /v1/admin/organizations` - List organizations
- `GET /v1/admin/templates` - List templates
- `GET /v1/admin/activity` - Audit trail
- `GET /v1/admin/stats` - Dashboard statistics

---

## Services & Utilities

### Services (`server/src/services/`)
- `otpService.js` - OTP generation, storage, verification
- `templateService.js` - Template CRUD and rendering
- `docxService.js` - Word document generation
- `pdfService.js` - PDF document generation
- `mlService.js` - ML recommendation engine (optional)
- `ruleEngine.js` - Rule-based recommendations (fallback)

### Utilities (`server/src/utils/`)
- `audit.js` - Audit logging (recordAudit, listAudits)
- `logger.js` - Structured logging (info, warn, error, getRecent)
- `validators.js` - Input validation (isEmail, isStrongPassword, validate)
- `helpers.js` - General utilities
- `errorHandler.js` - Error handling utilities

### Middleware (`server/src/middleware/`)
- `auth.js` - JWT authentication & dev token handling
- `rbac.js` - Role-based access control
- `tenantGuard.js` - Organization/tenant resolution
- `errorHandler.js` - Global error handler

---

## Frontend Architecture

### Context Providers
- `AuthContext` - User authentication state
- `OrganizationContext` - Organization profile state

### Pages
- `/auth/login` - Login page
- `/auth/signup` - Registration page
- `/auth/verify` - OTP verification
- `/dashboard` - Dashboard overview
- `/organization` - Organization profile
- `/assessment` - Security assessment
- `/recommendations` - Recommendation results
- `/policy-builder` - Document builder
- `/downloads` - Download center
- `/admin` - Admin dashboard (admin only)

### Services (`client/src/services/`)
- `authService.js` - Authentication API calls
- `organizationService.js` - Organization API calls
- `assessmentService.js` - Assessment API calls
- `recommendationService.js` - Recommendation API calls
- `documentService.js` - Document API calls
- `adminService.js` - Admin API calls

---

## Configuration

### Environment Variables
```bash
# Server
PORT=5000
MONGODB_URI=mongodb://localhost:27017/iso27001
JWT_SECRET=your-secret-key
ADMIN_EMAILS=admin@local.com

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@yourapp.com

# Client
VITE_API_URL=http://localhost:5000/v1
```

---

## Development Workflow

### Start Server
```bash
cd server
npm run dev  # Uses nodemon for hot reload
```

### Start Client
```bash
cd client
npm run dev  # Vite dev server with HMR
```

### Seed Data
```bash
cd server
node scripts/seed-users.js
node scripts/seed-orgs.js
node scripts/seed-audit.js
```

### Test Workflow
```bash
# Health check
curl http://localhost:5000/api/health

# Create user
curl -X POST http://localhost:5000/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","contactPersonName":"Test User","password":"pass1234"}'

# Verify OTP (use returned OTP from dev mode)
curl -X POST http://localhost:5000/v1/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","code":"123456"}'
```

---

## Key Design Patterns

1. **DB-First with File Fallback** - Every operation tries MongoDB first, falls back to JSON files
2. **Tenant/Org Isolation** - tenantGuard middleware resolves organization for every request
3. **Audit Everything** - recordAudit called on all major actions
4. **OTP Authentication** - Passwordless login with OTP codes
5. **Template-Based Generation** - Reusable templates with variable substitution
6. **Reactive State** - Context providers sync state across components
7. **Protected Routes** - Authentication and authorization guards

---

## Next Steps for Enhancement

1. **Real PDF Generation** - Integrate pdfkit or puppeteer for proper PDFs
2. **Email Delivery** - Configure SMTP for OTP and document delivery
3. **ML Integration** - Connect Python ML engine for advanced recommendations
4. **Advanced Templates** - Add Handlebars/EJS for conditional logic
5. **Bulk Operations** - Generate multiple documents at once
6. **Version Control** - Track document revisions
7. **Collaboration** - Multi-user organization access
8. **Analytics** - Dashboard metrics and usage tracking

---

## File Structure Summary

```
iso27001-policy-generator/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── context/       # State management
│   │   ├── pages/         # Route pages
│   │   ├── services/      # API clients
│   │   └── utils/         # Helpers
│   └── package.json
├── server/                # Express backend
│   ├── src/
│   │   ├── controllers/   # Business logic
│   │   ├── middleware/    # Express middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business services
│   │   ├── utils/         # Utilities
│   │   └── data/          # File-backed storage
│   ├── scripts/           # Seed scripts
│   └── package.json
├── templates/             # Policy/procedure templates
│   ├── policies/
│   ├── procedures/
│   └── metadata/
├── ml-engine/             # Python ML (optional)
└── docs/                  # Documentation
```
