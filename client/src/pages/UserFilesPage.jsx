import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userFilesService from '../services/userFilesService';
import { Trash2, FileText, DownloadCloud, Users, ArrowLeft, Shield, File, Archive } from 'lucide-react';
import toast from 'react-hot-toast';

const TypeBadge = ({ type }) => {
  const config = {
    pdf: { bg: '#FEF3C7', color: '#92400E', label: 'PDF' },
    docx: { bg: '#DBEAFE', color: '#1E40AF', label: 'DOCX' },
    zip: { bg: '#EDE9FE', color: '#5B21B6', label: 'ZIP' },
    txt: { bg: '#F3F4F6', color: '#374151', label: 'TXT' },
    other: { bg: '#F3F4F6', color: '#374151', label: 'OTHER' }
  };
  const { bg, color, label } = config[type] || config.other;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '0.25rem 0.625rem',
      backgroundColor: bg,
      color: color,
      borderRadius: '0.375rem',
      fontSize: '0.75rem',
      fontWeight: '600'
    }}>
      {label}
    </span>
  );
};

const toKB = (n) => {
  const v = Number(n || 0);
  if (!v) return '—';
  return `${Math.max(1, Math.round(v / 1024))} KB`;
};

const FileCard = ({ f, onClear }) => {
  const getIcon = (type) => {
    if (type === 'zip') return <Archive size={20} color="#5B21B6" />;
    return <FileText size={20} color="#3B82F6" />;
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem 1.25rem',
      backgroundColor: 'white',
      border: '1px solid #E5E7EB',
      borderRadius: '0.75rem',
      transition: 'all 0.2s',
      cursor: 'default'
    }}
    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)'}
    onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: 0 }}>
        <div style={{
          width: '3rem',
          height: '3rem',
          backgroundColor: '#EFF6FF',
          borderRadius: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          {getIcon(f.type)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <p style={{
              fontSize: '0.9375rem',
              fontWeight: '600',
              color: '#111827',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {f.name}
            </p>
            <TypeBadge type={f.type} />
          </div>
          <div style={{
            display: 'flex',
            gap: '1rem',
            fontSize: '0.8125rem',
            color: '#6B7280'
          }}>
            <span>{new Date(f.createdAt).toLocaleString()}</span>
            <span>•</span>
            <span>{toKB(f.size)}</span>
          </div>
        </div>
      </div>
      <button
        onClick={() => onClear(f)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          backgroundColor: 'white',
          color: '#EF4444',
          border: '1px solid #FECACA',
          borderRadius: '0.5rem',
          cursor: 'pointer',
          fontSize: '0.875rem',
          fontWeight: '500',
          transition: 'all 0.2s'
        }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FEF2F2'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
      >
        <Trash2 size={16} />
        Clear
      </button>
    </div>
  );
};

export default function UserFilesPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('generated');
  const [generated, setGenerated] = useState([]);
  const [downloaded, setDownloaded] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      // Always use organization scope
      const params = { scope: 'org' };
      const [g, d] = await Promise.all([
        userFilesService.list('generated', params),
        userFilesService.list('downloaded', params)
      ]);
      if (g.success) setGenerated(g.data);
      if (d.success) setDownloaded(d.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const clearItem = async (f) => {
    const resp = await userFilesService.remove(f._id);
    if (resp.success) {
      toast.success('File removed');
      if (f.kind === 'generated') setGenerated(prev => prev.filter(x => x._id !== f._id));
      else setDownloaded(prev => prev.filter(x => x._id !== f._id));
    } else {
      toast.error('Failed to remove file');
    }
  };

  const clearAll = async (kind) => {
    if (!window.confirm(`Clear all ${kind} files?`)) return;
    // Always use organization scope
    const resp = await userFilesService.clear(kind, { scope: 'org' });
    if (resp.success) {
      toast.success('All files cleared');
      if (kind === 'generated') setGenerated([]);
      else setDownloaded([]);
    } else {
      toast.error('Failed to clear files');
    }
  };

  const list = tab === 'generated' ? generated : downloaded;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #E5E7EB',
        padding: '1.25rem 2rem'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => navigate('/settings')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: 'transparent',
                border: '1px solid #D1D5DB',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                color: '#374151'
              }}
            >
              <ArrowLeft size={16} />
              Back to Settings
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Shield size={28} color="#3B82F6" />
              <h1 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: '#111827',
                margin: 0
              }}>
                User Files
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          borderBottom: '2px solid #E5E7EB',
          paddingBottom: '0'
        }}>
          <button
            onClick={() => setTab('generated')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: 'transparent',
              color: tab === 'generated' ? '#3B82F6' : '#6B7280',
              border: 'none',
              borderBottom: tab === 'generated' ? '2px solid #3B82F6' : '2px solid transparent',
              cursor: 'pointer',
              fontSize: '0.9375rem',
              fontWeight: '600',
              transition: 'all 0.2s',
              marginBottom: '-2px'
            }}
          >
            <FileText size={18} />
            Generated Files
            {generated.length > 0 && (
              <span style={{
                padding: '0.125rem 0.5rem',
                backgroundColor: tab === 'generated' ? '#3B82F6' : '#E5E7EB',
                color: tab === 'generated' ? 'white' : '#6B7280',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '600'
              }}>
                {generated.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('downloaded')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: 'transparent',
              color: tab === 'downloaded' ? '#3B82F6' : '#6B7280',
              border: 'none',
              borderBottom: tab === 'downloaded' ? '2px solid #3B82F6' : '2px solid transparent',
              cursor: 'pointer',
              fontSize: '0.9375rem',
              fontWeight: '600',
              transition: 'all 0.2s',
              marginBottom: '-2px'
            }}
          >
            <DownloadCloud size={18} />
            Downloaded Files
            {downloaded.length > 0 && (
              <span style={{
                padding: '0.125rem 0.5rem',
                backgroundColor: tab === 'downloaded' ? '#3B82F6' : '#E5E7EB',
                color: tab === 'downloaded' ? 'white' : '#6B7280',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '600'
              }}>
                {downloaded.length}
              </span>
            )}
          </button>
        </div>

        {/* Content Card */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          border: '1px solid #E5E7EB',
          overflow: 'hidden'
        }}>
          {/* Card Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #E5E7EB',
            backgroundColor: '#F9FAFB'
          }}>
            <div>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#111827',
                margin: 0,
                marginBottom: '0.25rem'
              }}>
                {tab === 'generated' ? 'Generated Files' : 'Downloaded Files'}
              </h3>
              <p style={{
                fontSize: '0.875rem',
                color: '#6B7280',
                margin: 0
              }}>
                {tab === 'generated' 
                  ? 'Files generated by your organization within the app'
                  : 'Files downloaded by your organization'
                }
              </p>
            </div>
            {list.length > 0 && (
              <button
                onClick={() => clearAll(tab)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 1.25rem',
                  backgroundColor: 'white',
                  color: '#EF4444',
                  border: '1px solid #FECACA',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FEF2F2'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
              >
                <Trash2 size={16} />
                Clear All
              </button>
            )}
          </div>

          {/* Card Body */}
          <div style={{ padding: '1.5rem' }}>
            {loading ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                color: '#9CA3AF'
              }}>
                <div style={{
                  width: '3rem',
                  height: '3rem',
                  border: '3px solid #E5E7EB',
                  borderTop: '3px solid #3B82F6',
                  borderRadius: '50%',
                  margin: '0 auto 1rem',
                  animation: 'spin 1s linear infinite'
                }} />
                <p style={{ margin: 0 }}>Loading files...</p>
              </div>
            ) : list.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                color: '#9CA3AF'
              }}>
                <File size={48} color="#D1D5DB" style={{ margin: '0 auto 1rem' }} />
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#6B7280',
                  margin: '0 0 0.5rem'
                }}>
                  No files yet
                </h3>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>
                  {tab === 'generated' 
                    ? 'Files will appear here when you generate policies or documents'
                    : 'Files will appear here when you download documents from the system'
                  }
                </p>
              </div>
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                {list.map(f => <FileCard key={f._id} f={f} onClear={clearItem} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
