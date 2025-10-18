import { Clock, User, Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const VersionHistory = ({ documentId, versions = [] }) => {
  const defaultVersions = versions.length > 0 ? versions : [
    {
      version: 'v1.2',
      date: '2024-01-20',
      time: '14:30',
      author: 'John Doe',
      changes: 'Updated backup frequency and RTO values',
      size: '245 KB',
      current: true
    },
    {
      version: 'v1.1',
      date: '2024-01-18',
      time: '10:15',
      author: 'Jane Smith',
      changes: 'Added encryption standards section',
      size: '238 KB',
      current: false
    },
    {
      version: 'v1.0',
      date: '2024-01-15',
      time: '09:00',
      author: 'John Doe',
      changes: 'Initial policy creation',
      size: '230 KB',
      current: false
    }
  ];

  const handleDownloadVersion = (version) => {
    toast.success(`Downloading ${version.version}...`);
  };

  const handlePreviewVersion = (version) => {
    toast.success(`Opening preview for ${version.version}...`);
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '0.75rem',
      border: '1px solid #E5E7EB'
    }}>
      <h3 style={{
        fontSize: '1.125rem',
        fontWeight: '600',
        color: '#111827',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Clock size={20} />
        Version History
      </h3>

      <div style={{ position: 'relative' }}>
        {/* Timeline */}
        <div style={{
          position: 'absolute',
          left: '1rem',
          top: '1rem',
          bottom: '1rem',
          width: '2px',
          backgroundColor: '#E5E7EB'
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {defaultVersions.map((version, index) => (
            <div key={version.version} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
              {/* Timeline dot */}
              <div style={{
                width: '2rem',
                height: '2rem',
                borderRadius: '50%',
                backgroundColor: version.current ? '#3B82F6' : '#E5E7EB',
                border: `3px solid ${version.current ? '#EFF6FF' : '#F9FAFB'}`,
                flexShrink: 0,
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {version.current && (
                  <div style={{
                    width: '0.5rem',
                    height: '0.5rem',
                    borderRadius: '50%',
                    backgroundColor: 'white'
                  }} />
                )}
              </div>

              {/* Version Card */}
              <div style={{
                flex: 1,
                padding: '1rem',
                backgroundColor: version.current ? '#EFF6FF' : '#F9FAFB',
                border: `1px solid ${version.current ? '#BFDBFE' : '#E5E7EB'}`,
                borderRadius: '0.5rem'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                  marginBottom: '0.5rem'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h4 style={{
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: '#111827',
                        margin: 0
                      }}>
                        {version.version}
                      </h4>
                      {version.current && (
                        <span style={{
                          padding: '0.125rem 0.5rem',
                          backgroundColor: '#3B82F6',
                          color: 'white',
                          borderRadius: '0.25rem',
                          fontSize: '0.625rem',
                          fontWeight: '600'
                        }}>
                          CURRENT
                        </span>
                      )}
                    </div>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#6B7280',
                      margin: '0 0 0.5rem 0'
                    }}>
                      {version.date} at {version.time} • {version.size}
                    </p>
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#374151',
                      margin: '0 0 0.5rem 0'
                    }}>
                      {version.changes}
                    </p>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.75rem',
                      color: '#6B7280'
                    }}>
                      <User size={12} />
                      <span>{version.author}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handlePreviewVersion(version)}
                      style={{
                        padding: '0.375rem',
                        backgroundColor: 'white',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Preview"
                    >
                      <Eye size={14} color="#6B7280" />
                    </button>
                    <button
                      onClick={() => handleDownloadVersion(version)}
                      style={{
                        padding: '0.375rem',
                        backgroundColor: 'white',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Download"
                    >
                      <Download size={14} color="#6B7280" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {defaultVersions.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '2rem',
          color: '#9CA3AF'
        }}>
          <Clock size={48} color="#D1D5DB" style={{ margin: '0 auto 1rem' }} />
          <p style={{ fontSize: '0.875rem', margin: 0 }}>
            No version history available
          </p>
        </div>
      )}
    </div>
  );
};

export default VersionHistory;