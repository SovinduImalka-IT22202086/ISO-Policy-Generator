import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Download, FileText, ArrowLeft, Archive, RefreshCw } from 'lucide-react';
import DocumentList from '../components/downloads/DocumentList';
import DownloadCenter from '../components/downloads/DownloadCenter';
import VersionHistory from '../components/downloads/VersionHistory';
import toast from 'react-hot-toast';
import documentService from '../services/documentService';
import { downloadBlob } from '../utils/helpers';
import JSZip from 'jszip';
import WorkflowProgress from '../components/common/WorkflowProgress';
import useStepGuard from '../hooks/useStepGuard';
import { clearAllWorkflowData } from '../utils/workflowCleanup';
import { useAuth } from '../context/AuthContext';

const DownloadsPage = () => {
  // Ensure user completed all previous steps before accessing Downloads
  useStepGuard(5);

  const navigate = useNavigate();
  const { logout } = useAuth();
  const location = useLocation();

  const [documents, setDocuments] = useState([]);
  // No session-expired modal; we'll auto-redirect on 401
  const [downloadedDocuments, setDownloadedDocuments] = useState(new Set());

  const [viewDoc, setViewDoc] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFormat, setFilterFormat] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Track downloaded documents
  const markDocumentAsDownloaded = (docId) => {
    setDownloadedDocuments(prev => new Set([...prev, docId]));
  };

  // Handle starting a new workflow
  const handleStartNewWorkflow = () => {
    const confirmMsg = 'Start a new workflow? This will clear all current data and return you to the assessment page.';
    if (!window.confirm(confirmMsg)) return;
    
    clearAllWorkflowData();
    toast.success('Starting fresh workflow!');
    navigate('/assessment');
  };

  const handleDownload = (doc) => {
    // default to pdf if format not provided
    const format = doc.__downloadFormat || doc.format?.toLowerCase() || 'pdf';
    const fileExt = format === 'pdf' ? 'pdf' : format === 'docx' ? 'docx' : 'pdf';
    
    toast.loading(`Downloading ${doc.name}...`, { id: 'download' });
    
    // If we have a downloadUrl from the backend, use it directly
    if (doc.downloadUrl) {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        toast.error('Authentication required. Please login again.', { id: 'download' });
        logout();
        navigate('/auth/login');
        return;
      }
      // Ensure the desired format is explicitly requested
      const base = `http://localhost:5000${doc.downloadUrl}`;
      const urlObj = new URL(base);
      if (format) urlObj.searchParams.set('format', format);
      const url = urlObj.toString();
      
      fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(response => {
          if (response.status === 401) {
            logout();
            navigate('/auth/login');
            throw new Error('401 Unauthorized');
          }
          if (!response.ok) throw new Error('Download failed');
          return response.blob();
        })
        .then(async blob => {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${doc.name}.${fileExt}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
          toast.success(`Downloaded ${doc.name}!`, { id: 'download' });

          // Track downloaded document
          markDocumentAsDownloaded(doc.id);
          
          // Record downloaded file in user files
          try {
            const userFilesService = (await import('../services/userFilesService')).default;
            await userFilesService.record({
              name: doc.name || 'Document',
              type: format,
              mime: format === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
              size: blob.size || 0,
              sourceId: doc.id,
              kind: 'downloaded'
            });
          } catch (e) { 
            console.warn('Failed to record download:', e);
          }
        })
        .catch(err => {
          console.error('Download failed', err);
          if (String(err?.message || '').includes('401')) {
            toast.error('Your session has expired', { id: 'download' });
          } else {
            toast.error('Download failed', { id: 'download' });
          }
        });
      return;
    }
    
    // Fallback to documentService
    (async () => {
      try {
        const result = await documentService.downloadDocument(doc.id, format);
        if (result && result.success) {
          const data = result.data;
          if (data && data instanceof Blob) {
            downloadBlob(data, `${doc.name}.${fileExt}`);
          } else if (data && data.content) {
            downloadBlob(new Blob([data.content], { type: 'application/pdf' }), `${doc.name}.${fileExt}`);
          } else {
            const preview = `Downloaded document: ${doc.name}\nGenerated at ${new Date().toISOString()}`;
            downloadBlob(new Blob([preview], { type: 'text/plain' }), `${doc.name}.txt`);
          }
          toast.success(`Downloaded ${doc.name}!`, { id: 'download' });

          // Track downloaded document
          markDocumentAsDownloaded(doc.id);
        }
      } catch (err) {
        console.error('Download failed', err);
        toast.error('Download failed', { id: 'download' });
      }
    })();
  };

  const handleDelete = (docId) => {
    setDocuments(prev => prev.filter(d => d.id !== docId));
  };

  const handleView = (doc) => {
    setSelectedDoc(doc);
    setViewDoc(doc);
  };

  const handleCloseView = () => setViewDoc(null);

  const getDocumentPreview = (doc) => {
    return `# ${doc.name}\nDocument ID: ${doc.control}\nVersion: ${doc.version}\nDate: ${doc.date}\n\n---\n\nThis is a preview of the ${doc.name}. The full generated document will contain the complete ISO 27001 aligned content.`;
  };

  const handleDownloadAll = () => {
    toast.loading('Preparing ZIP archive with all documents...', { id: 'download-all' });
    (async () => {
      try {
        const res = await documentService.getDocumentHistory();
        if (!(res && res.success)) return toast.error('Failed to get documents', { id: 'download-all' });
        const items = Array.isArray(res.data) ? res.data : [];
        if (items.length === 0) {
          toast.error('No documents available', { id: 'download-all' });
          return;
        }
        const zip = new JSZip();
        for (const item of items) {
          try {
            const preferPdf = item.mime && item.mime.includes('pdf');
            const fmt = preferPdf ? 'pdf' : 'docx';
            const dl = await documentService.downloadDocument(item.id || item.document_version_id || item.documentVersionId, fmt);
            if (dl && dl.success && dl.data) {
              const blob = dl.data instanceof Blob ? dl.data : new Blob([dl.data?.content || ''], { type: item.mime || 'application/octet-stream' });
              const safeName = (item.name || `document_${item.id || Date.now()}`).replace(/[^a-z0-9\-\.\_]/gi, '_');
              const ext = preferPdf ? 'pdf' : 'docx';
              zip.file(`${safeName}.${ext}`, blob);
            }
          } catch (err) {
            console.warn('Skipping file due to error:', err?.message || err);
          }
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, `all_documents_${Date.now()}.zip`);
        toast.success('All documents downloaded!', { id: 'download-all' });
        documents.forEach(doc => markDocumentAsDownloaded(doc.id));
        // Return to Dashboard after downloads
        setTimeout(() => {
          toast.success('Returning to dashboard…');
          navigate('/dashboard');
        }, 800);
      } catch (err) {
        console.error('ZIP assembly failed:', err);
        toast.error('Failed to prepare archive', { id: 'download-all' });
      }
    })();
  };

  // Download selected document ids as a simple ZIP-like blob by fetching each; fallback to concatenated text
  const handleDownloadSelected = async (ids = [], format = 'pdf') => {
    if (!ids || ids.length === 0) return toast('No documents selected');
    toast.loading('Preparing selected documents...', { id: 'download-selected' });
    try {
      const blobs = [];
      for (const id of ids) {
        try {
          const res = await documentService.downloadDocument(id, format);
          if (res && res.success && res.data) {
            // if response is blob-like
            blobs.push({ id, blob: res.data, name: `doc_${id}.${format === 'pdf' ? 'pdf' : 'docx'}` });
          } else if (res && res.data && res.data.content) {
            blobs.push({ id, blob: new Blob([res.data.content], { type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), name: `doc_${id}.${format === 'pdf' ? 'pdf' : 'docx'}` });
          }
        } catch (err) {
          // ignore per-doc failures
        }
      }

      if (blobs.length === 0) {
        toast.error('No files available to download', { id: 'download-selected' });
        return;
      }

      const zip = new JSZip();
      for (const b of blobs) {
        try {
          const name = b.name;
          zip.file(name, b.blob);
        } catch (err) {
          // skip
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `selected_documents_${Date.now()}.zip`);
      toast.success('Selected documents downloaded!', { id: 'download-selected' });
      
      // Mark selected documents as downloaded
      ids.forEach(id => markDocumentAsDownloaded(id));
    } catch (err) {
      console.error(err);
      toast.error('Failed to prepare selected documents', { id: 'download-selected' });
    }
  };

  useEffect(() => {
    (async () => {
      try {
        // First check localStorage for generated documents
        const storedDocs = localStorage.getItem('generatedDocuments');
        if (storedDocs) {
          try {
            const parsedDocs = JSON.parse(storedDocs);
            if (Array.isArray(parsedDocs) && parsedDocs.length > 0) {
              console.log('Loading documents from localStorage:', parsedDocs);
              setDocuments(parsedDocs.map((d, idx) => ({
                id: d.id || `doc-${idx}`,
                name: d.name || `Document ${idx+1}`,
                control: d.policyId || d.id || '',
                version: 'v1.0',
                date: new Date().toISOString().split('T')[0],
                size: '—',
                format: (d.format || 'pdf').toUpperCase(),
                status: 'approved',
                downloadUrl: d.downloadUrl
              })));
              return;
            }
          } catch (e) {
            console.error('Failed to parse stored documents:', e);
          }
        }

        // Check navigation state
        const navDocs = location.state?.generatedPolicies;
        const recs = location.state?.recommendedPolicies;
        if (Array.isArray(navDocs) && navDocs.length > 0) {
          // If documents were just generated, prefer them
          setDocuments(navDocs.map((d, idx) => ({
            id: d.id || d.document_version_id || `doc-${idx}`,
            name: d.name || d.title || `Document ${idx+1}`,
            control: d.template || d.control || '',
            version: d.version || 'v1.0',
            date: d.createdAt || new Date().toISOString(),
            size: Math.round((d.size || 200000)/1024) + ' KB',
            format: (d.mime && d.mime.includes('pdf')) ? 'PDF' : 'DOCX',
            status: 'approved'
          })));
          return;
        }

        if (Array.isArray(recs) && recs.length > 0) {
          // Map recommended policies into a documents list for download
          setDocuments(recs.map((p, idx) => ({
            id: p.id || `doc-${idx}`,
            name: p.title || `Policy ${p.id}`,
            control: p.id,
            version: 'v1.0',
            date: new Date().toISOString().slice(0,10),
            size: '—',
            format: 'PDF',
            status: 'approved'
          })));
          return;
        }

        // Fallback to history if nothing passed in state
        const res = await documentService.getDocumentHistory();
        if (res && res.success) {
          setDocuments(res.data.map((d, idx) => ({ 
            id: d.id || `doc-${idx}`, 
            name: d.name, 
            control: d.template || '', 
            version: 'v1.0', 
            date: d.createdAt, 
            size: Math.round((d.size||0)/1024) + ' KB', 
            format: d.mime && d.mime.includes('pdf') ? 'PDF' : 'DOCX', 
            status: 'approved',
            downloadUrl: d.downloadUrl 
          })));
        }
      } catch (err) {
        console.error('Failed to load documents:', err);
      }
    })();
  }, [location.state]);

  // Filter and sort documents based on search/filter/sort state
  const filteredDocuments = documents.filter(d => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const inName = (d.name || '').toLowerCase().includes(q);
      const inControl = (d.control || '').toLowerCase().includes(q);
      if (!inName && !inControl) return false;
    }
    if (filterFormat && filterFormat !== 'all') {
      if (filterFormat === 'pdf' && (!d.format || d.format.toLowerCase() !== 'pdf')) return false;
      if (filterFormat === 'docx' && (!d.format || d.format.toLowerCase() !== 'docx')) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
    if (sortBy === 'size') {
      const pa = parseInt((a.size||'0').split(' ')[0]);
      const pb = parseInt((b.size||'0').split(' ')[0]);
      return pb - pa;
    }
    // default date desc
    return new Date(b.date) - new Date(a.date);
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', padding: '2rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <WorkflowProgress currentStep={5} />
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <button onClick={() => navigate('/policy-builder')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ArrowLeft size={18} />
            ← Back to Policy Builder
          </button>
          
          <button 
            onClick={handleStartNewWorkflow}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              padding: '0.625rem 1.25rem',
              backgroundColor: '#10B981',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.875rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#10B981'}
          >
            <RefreshCw size={18} />
            Start New Workflow
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1rem' }}>
          <div>
            {/* Auth errors are handled by auto-redirect; no session-expired modal */}
            <DownloadCenter
              onDownloadAll={handleDownloadAll}
              totalDocuments={documents.length}
              totalSize={'1.02 MB'}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filterFormat={filterFormat}
              setFilterFormat={setFilterFormat}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
              <div style={{ marginTop: '1rem' }}>
              <DocumentList
                documents={filteredDocuments}
                onDownload={(doc, fmt) => { doc.__downloadFormat = fmt || 'pdf'; handleDownload(doc); }}
                onDelete={(id) => { handleDelete(id); }}
                onPreview={handleView}
                onDownloadSelected={(ids, fmt) => handleDownloadSelected(ids, fmt)}
                onEdit={(id, updated) => {
                  setDocuments(prev => prev.map(d => d.id === id ? { ...d, ...updated } : d));
                  toast.success('Document updated');
                }}
              />
            </div>
          </div>

          <aside>
            <VersionHistory documentId={selectedDoc?.id} versions={selectedDoc ? undefined : []} />
          </aside>
        </div>

        {/* Empty state */}
        {documents.length === 0 && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center', color: '#6B7280' }}>
            <Download size={64} color="#D1D5DB" />
            <p>No documents yet — generate policies to see them here.</p>
          </div>
        )}

        {/* Preview Modal */}
        {viewDoc && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }} onClick={handleCloseView}>
            <div style={{ width: 'min(90%, 900px)', maxHeight: '90vh', backgroundColor: 'white', borderRadius: '0.75rem', overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid #E5E7EB' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <FileText size={20} color="#111827" />
                  <h3 style={{ margin: 0 }}>{viewDoc.name}</h3>
                </div>
                <div>
                  <button onClick={handleCloseView} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontWeight: 600 }}>Close</button>
                </div>
              </div>

              <div style={{ padding: '1.5rem', overflowY: 'auto', maxHeight: '70vh', fontFamily: 'Georgia, serif', color: '#374151', lineHeight: 1.6 }}>
                <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{getDocumentPreview(viewDoc)}</pre>
              </div>

              <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #E5E7EB', backgroundColor: '#F9FAFB', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button onClick={() => { handleDownload(viewDoc); handleCloseView(); }} style={{ padding: '0.5rem 1rem', backgroundColor: '#3B82F6', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 600 }}>Download</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DownloadsPage;