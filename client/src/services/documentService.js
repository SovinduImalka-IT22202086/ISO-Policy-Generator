import api from './api';
import { handleApiError } from './api';
import userFilesService from './userFilesService';

export const documentService = {
  // Generate documents for selected policies
  async generateDocuments(payload) {
    try {
      const response = await api.post('/documents/generate', payload);
      // Record generated files for the current user
      try {
        const docs = response?.data?.documents || [];
        for (const d of docs) {
          await userFilesService.record({
            name: d.name || 'Document',
            type: String(d.format || 'pdf').toLowerCase(),
            mime: d.format === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
            size: 0,
            sourceId: d.id,
            kind: 'generated'
          });
        }
      } catch (e) { /* non-blocking */ }
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  },
  // Get available templates for a control
  async getTemplates(controlId) {
    try {
      const response = await api.get(`/templates?control_id=${controlId}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      // Fallback to default templates
      const defaultTemplates = this.getDefaultTemplates(controlId);
      return {
        success: true,
        data: defaultTemplates,
        fromCache: true
      };
    }
  },

  // Render document with variables
  async renderDocument(templateId, variables) {
    try {
      const response = await api.post('/documents/render', {
        template_id: templateId,
        variables: variables
      });

      // Store document version
      if (response.data.document_version_id) {
        this.storeDocumentVersion(response.data.document_version_id, templateId, variables);
      }

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get document preview
  async getDocumentPreview(documentVersionId) {
    try {
      const response = await api.get(`/documents/${documentVersionId}/preview`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Download document in specific format
  async downloadDocument(documentVersionId, format = 'pdf') {
    try {
      const response = await api.post('/downloads', {
        document_version_id: documentVersionId,
        format: format
      }, { responseType: 'blob' });

      // Track download
      this.trackDownload(documentVersionId, format);

      // Record downloaded file
      try {
        await userFilesService.record({
          name: `doc_${documentVersionId}`,
          type: String(format || 'pdf').toLowerCase(),
          mime: format === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
          size: (response?.data && response.data.size) ? response.data.size : 0,
          sourceId: documentVersionId,
          kind: 'downloaded'
        });
      } catch (e) { /* non-blocking */ }

      return {
        success: true,
        data: response.data // Blob when responseType:'blob'
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get document history
  async getDocumentHistory() {
    try {
      const response = await api.get('/documents/history');
      // Server returns { success: true, data: [...] }
      const payload = response?.data;
      return {
        success: true,
        data: Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload) ? payload : [])
      };
    } catch (error) {
      // Return cached history
      const cached = this.getCachedDocumentHistory();
      return {
        success: true,
        data: cached || [],
        fromCache: true
      };
    }
  },

  // Get default templates (fallback)
  getDefaultTemplates(controlId) {
    const templates = {
      'information_security_policy': {
        id: 'information_security_policy',
        title: 'Information Security Policy',
        description: 'Overall information security policy for the organization',
        type: 'policy',
        variables: ['OrgName', 'EffectiveDate', 'ReviewCycle', 'SecurityOfficer'],
        content: `# INFORMATION SECURITY POLICY

## 1. Purpose
This policy establishes the framework for information security at {OrgName}. 

## 2. Scope
This policy applies to all employees, contractors, and third parties working with {OrgName} systems.

## 3. Policy
Management is committed to implementing and maintaining an effective Information Security Management System (ISMS).

**Effective Date:** {EffectiveDate}
**Review Cycle:** {ReviewCycle}
**Security Officer:** {SecurityOfficer}`
      },
      'access_control_policy': {
        id: 'access_control_policy',
        title: 'Access Control Policy',
        description: 'Policy for user access management and authentication',
        type: 'policy',
        variables: ['OrgName', 'MFARequired', 'AccessReviewFrequency'],
        content: `# ACCESS CONTROL POLICY

## 1. Purpose
To ensure proper user access control to {OrgName}'s information assets.

## 2. User Access Management
All users must complete a formal registration process.

## 3. Authentication
Multi-factor authentication: {MFARequired}

## 4. Access Review
Access rights will be reviewed every {AccessReviewFrequency} months.`
      },
      'incident_response_policy': {
        id: 'incident_response_policy',
        title: 'Incident Response Policy',
        description: 'Policy for handling security incidents',
        type: 'policy',
        variables: ['OrgName', 'IncidentResponseTeam', 'ReportingTimeline'],
        content: `# INCIDENT RESPONSE POLICY

## 1. Purpose
To establish procedures for responding to information security incidents at {OrgName}.

## 2. Incident Response Team
Primary contacts: {IncidentResponseTeam}

## 3. Reporting
All incidents must be reported within {ReportingTimeline} hours.`
      }
    };

    // Return templates for specific control or all templates
    if (controlId) {
      // Map control IDs to templates (simplified mapping)
      const controlToTemplateMap = {
        'A.5.1.1': ['information_security_policy'],
        'A.9.2.1': ['access_control_policy'],
        'A.16.1.1': ['incident_response_policy']
      };

      const templateIds = controlToTemplateMap[controlId] || [];
      return templateIds.map(id => templates[id]).filter(Boolean);
    }

    return Object.values(templates);
  },

  // Store document version locally
  storeDocumentVersion(versionId, templateId, variables) {
    try {
      const documents = this.getCachedDocumentHistory();
      const newDocument = {
        id: versionId,
        templateId: templateId,
        variables: variables,
        createdAt: new Date().toISOString(),
        status: 'generated'
      };

      const updatedDocuments = documents ? [newDocument, ...documents] : [newDocument];
      localStorage.setItem('documentHistory', JSON.stringify(updatedDocuments));
    } catch (error) {
      console.error('Error storing document version:', error);
    }
  },

  // Track download locally
  trackDownload(documentVersionId, format) {
    try {
      const downloads = JSON.parse(localStorage.getItem('downloads') || '[]');
      downloads.push({
        documentVersionId,
        format,
        downloadedAt: new Date().toISOString()
      });
      localStorage.setItem('downloads', JSON.stringify(downloads));
    } catch (error) {
      console.error('Error tracking download:', error);
    }
  },

  // Get cached document history
  getCachedDocumentHistory() {
    try {
      return JSON.parse(localStorage.getItem('documentHistory') || '[]');
    } catch (error) {
      console.error('Error reading document history:', error);
      return [];
    }
  },

  // Get download history
  getDownloadHistory() {
    try {
      return JSON.parse(localStorage.getItem('downloads') || '[]');
    } catch (error) {
      console.error('Error reading download history:', error);
      return [];
    }
  },

  // Clear all document data
  clearDocumentData() {
    localStorage.removeItem('documentHistory');
    localStorage.removeItem('downloads');
    localStorage.removeItem('selectedPolicies');
  }
};

export default documentService;