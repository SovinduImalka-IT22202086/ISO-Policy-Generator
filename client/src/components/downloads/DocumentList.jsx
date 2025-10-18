import { useState } from 'react';
import { FileText, Download, Eye, MoreVertical, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentList = ({ documents = [], onDownload, onDelete, onPreview, onDownloadSelected, onEdit }) => {
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [showMenu, setShowMenu] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editValues, setEditValues] = useState({});

  const inputStyle = {
    width: '100%',
    padding: '0.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.375rem',
    fontSize: '0.875rem'
  };

  const defaultDocuments = documents.length > 0 ? documents : [
    {
      id: 1,
      name: 'Information Security Policy',
      control: 'A.5.1',
      version: 'v1.0',
      date: '2024-01-15',
      size: '245 KB',
      format: 'PDF',
      status: 'approved'
    },
    {
      id: 2,
      name: 'Backup and Recovery Policy',
      control: 'A.8.3',
      version: 'v1.0',
      date: '2024-01-15',
      size: '189 KB',
      format: 'DOCX',
      status: 'approved'
    },
    {
      id: 3,
      name: 'Incident Response Policy',
      control: 'A.5.33',
      version: 'v1.0',
      date: '2024-01-15',
      size: '312 KB',
      format: 'PDF',
      status: 'approved'
    },
    {
      id: 4,
      name: 'Access Control Policy',
      control: 'A.5.15',
      version: 'v1.0',
      date: '2024-01-15',
      size: '278 KB',
      format: 'DOCX',
      status: 'draft'
    }
  ];

  const handleSelectDoc = (docId) => {
    setSelectedDocs(prev =>
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDocs.length === defaultDocuments.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(defaultDocuments.map(doc => doc.id));
    }
  };

  const handleDownloadDoc = (doc) => {
    toast.success(`Downloading ${doc.name}...`);
    if (onDownload) onDownload(doc, doc.format && doc.format.toLowerCase() === 'docx' ? 'docx' : 'pdf');
  };

  const handlePreviewDoc = (doc) => {
    toast.success(`Opening preview for ${doc.name}...`);
    if (onPreview) onPreview(doc);
  };

  const handleDeleteDoc = (doc) => {
    if (window.confirm(`Are you sure you want to delete ${doc.name}?`)) {
      toast.success(`${doc.name} deleted`);
      if (onDelete) onDelete(doc.id);
    }
  };

  const handleDownloadSelected = () => {
    if (!onDownloadSelected) return toast('No bulk download handler');
    onDownloadSelected(selectedDocs, 'pdf');
  };

  const startEdit = (doc) => {
    setEditing(doc.id);
    setEditValues({ name: doc.name, status: doc.status });
    setShowMenu(null);
  };

  const saveEdit = (docId) => {
    if (onEdit) onEdit(docId, editValues);
    setEditing(null);
    setEditValues({});
  };

  const getFormatColor = (format) => {
    return format === 'PDF' ? { bg: '#FEF3C7', text: '#92400E' } : { bg: '#DBEAFE', text: '#1E40AF' };
  };

  const getStatusBadge = (status) => {
    const styles = {
      approved: { bg: '#D1FAE5', text: '#065F46', label: 'Approved' },
      draft: { bg: '#FEF3C7', text: '#92400E', label: 'Draft' },
      pending: { bg: '#DBEAFE', text: '#1E40AF', label: 'Pending' }
    };
    return styles[status] || styles.draft;
  };

  return (
    <div>
      {/* Header with bulk actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input type="checkbox" checked={selectedDocs.length > 0 && selectedDocs.length === documents.length} onChange={() => {
            if (selectedDocs.length === documents.length) setSelectedDocs([]); else setSelectedDocs(documents.map(d => d.id));
          }} style={{ width: '1.125rem', height: '1.125rem' }} />
          <span style={{ fontSize: '0.875rem', color: '#6B7280' }}>{selectedDocs.length} selected</span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleDownloadSelected} style={{ padding: '0.5rem 1rem', backgroundColor: '#3B82F6', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Download Selected</button>
          <button onClick={() => setSelectedDocs([])} style={{ padding: '0.5rem 1rem', backgroundColor: 'white', color: '#6B7280', border: '1px solid #D1D5DB', borderRadius: '0.375rem', cursor: 'pointer' }}>Clear</button>
        </div>
      </div>

      {/* Document List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {defaultDocuments.map(doc => {
          const formatColor = getFormatColor(doc.format);
          const statusBadge = getStatusBadge(doc.status);
          const isSelected = selectedDocs.includes(doc.id);

          return (
            <div
              key={doc.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.25rem',
                backgroundColor: isSelected ? '#F0F9FF' : 'white',
                border: `2px solid ${isSelected ? '#3B82F6' : '#E5E7EB'}`,
                borderRadius: '0.75rem',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!isSelected) e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
              }}
              onMouseLeave={(e) => {
                if (!isSelected) e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => handleSelectDoc(doc.id)}
                style={{
                  width: '1.25rem',
                  height: '1.25rem',
                  marginRight: '1rem',
                  cursor: 'pointer'
                }}
              />

              {/* Icon */}
              <div style={{
                width: '3rem',
                height: '3rem',
                backgroundColor: '#EFF6FF',
                borderRadius: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '1rem',
                flexShrink: 0
              }}>
                <FileText size={24} color="#3B82F6" />
              </div>

                {/* Document Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  {editing === doc.id ? (
                    <input value={editValues.name || ''} onChange={(e) => setEditValues(prev => ({ ...prev, name: e.target.value }))} style={{ ...inputStyle, marginRight: '0.5rem' }} />
                  ) : (
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#111827',
                      margin: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {doc.name}
                    </h3>
                  )}
                  <span style={{
                    padding: '0.125rem 0.5rem',
                    backgroundColor: statusBadge.bg,
                    color: statusBadge.text,
                    borderRadius: '0.25rem',
                    fontSize: '0.625rem',
                    fontWeight: '600',
                    textTransform: 'uppercase'
                  }}>
                    {statusBadge.label}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '0.75rem',
                  fontSize: '0.75rem',
                  color: '#6B7280',
                  flexWrap: 'wrap'
                }}>
                  <span>Control: {doc.control}</span>
                  <span>•</span>
                  <span>{doc.version}</span>
                  <span>•</span>
                  <span>{doc.date}</span>
                  <span>•</span>
                  <span>{doc.size}</span>
                </div>
              </div>

              {/* Format Badge */}
              <span style={{
                padding: '0.25rem 0.75rem',
                backgroundColor: formatColor.bg,
                color: formatColor.text,
                borderRadius: '0.25rem',
                fontSize: '0.75rem',
                fontWeight: '600',
                marginRight: '0.75rem'
              }}>
                {doc.format}
              </span>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreviewDoc(doc);
                  }}
                  style={{
                    padding: '0.5rem',
                    backgroundColor: 'transparent',
                    border: '1px solid #D1D5DB',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Preview"
                >
                  <Eye size={16} color="#6B7280" />
                </button>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <select onChange={(e) => { doc.__downloadFormat = e.target.value; }} defaultValue={doc.format && doc.format.toLowerCase() === 'docx' ? 'docx' : 'pdf'} style={{ padding: '0.4rem', borderRadius: '0.25rem', border: '1px solid #D1D5DB' }}>
                    <option value="pdf">PDF</option>
                    <option value="docx">DOCX</option>
                  </select>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadDoc(doc);
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(showMenu === doc.id ? null : doc.id);
                    }}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: 'transparent',
                      border: '1px solid #D1D5DB',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <MoreVertical size={16} color="#6B7280" />
                  </button>
                  {showMenu === doc.id && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      marginTop: '0.25rem',
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                      zIndex: 10,
                      minWidth: '150px'
                    }}>
                      <button
                        onClick={() => startEdit(doc)}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          textAlign: 'left',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(null);
                          handleDeleteDoc(doc);
                        }}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          textAlign: 'left',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          color: '#EF4444',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {defaultDocuments.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          border: '2px dashed #E5E7EB'
        }}>
          <FileText size={64} color="#D1D5DB" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
            No documents yet
          </h3>
          <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: 0 }}>
            Generate policies to see them here
          </p>
        </div>
      )}
    </div>
  );
};

export default DocumentList;