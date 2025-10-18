import { useState } from 'react';
import { Eye, Download, Maximize2, Minimize2, Copy, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentPreview = ({ content, policyTitle, policyId, format = 'markdown' }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success('Content copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPreview = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${policyTitle.replace(/\s+/g, '_')}_preview.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Preview downloaded!');
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div style={{
      position: isFullscreen ? 'fixed' : 'relative',
      top: isFullscreen ? 0 : 'auto',
      left: isFullscreen ? 0 : 'auto',
      right: isFullscreen ? 0 : 'auto',
      bottom: isFullscreen ? 0 : 'auto',
      zIndex: isFullscreen ? 9999 : 1,
      backgroundColor: 'white',
      borderRadius: isFullscreen ? 0 : '1rem',
      border: isFullscreen ? 'none' : '1px solid #E5E7EB',
      boxShadow: isFullscreen ? 'none' : '0 1px 3px rgba(0,0,0,0.1)',
      display: 'flex',
      flexDirection: 'column',
      height: isFullscreen ? '100vh' : 'auto',
      maxHeight: isFullscreen ? '100vh' : 'calc(100vh - 12rem)'
    }}>
      {/* Header */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid #E5E7EB',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: isFullscreen ? 0 : '1rem 1rem 0 0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Eye size={20} color="#6B7280" />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: 0 }}>
            Live Preview
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            padding: '0.25rem 0.75rem',
            backgroundColor: '#EFF6FF',
            color: '#3B82F6',
            borderRadius: '0.25rem',
            fontSize: '0.75rem',
            fontWeight: '600'
          }}>
            {policyTitle}
          </div>
          
          <button
            onClick={handleCopy}
            style={{
              padding: '0.5rem',
              backgroundColor: 'transparent',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Copy to clipboard"
          >
            {copied ? <CheckCircle2 size={16} color="#10B981" /> : <Copy size={16} color="#6B7280" />}
          </button>

          <button
            onClick={handleDownloadPreview}
            style={{
              padding: '0.5rem',
              backgroundColor: 'transparent',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Download preview"
          >
            <Download size={16} color="#6B7280" />
          </button>

          <button
            onClick={toggleFullscreen}
            style={{
              padding: '0.5rem',
              backgroundColor: 'transparent',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} color="#6B7280" /> : <Maximize2 size={16} color="#6B7280" />}
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div style={{
        flex: 1,
        padding: '2rem',
        overflowY: 'auto',
        backgroundColor: '#FAFAFA',
        fontFamily: 'Georgia, serif',
        fontSize: '0.875rem',
        lineHeight: '1.8',
        color: '#374151'
      }}>
        <pre style={{
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
          fontFamily: 'Georgia, serif',
          margin: 0,
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.5rem',
          border: '1px solid #E5E7EB'
        }}>
          {content || 'Fill in the form to see a live preview of your policy document...'}
        </pre>
      </div>

      {/* Footer */}
      <div style={{
        padding: '1rem 1.5rem',
        backgroundColor: '#F9FAFB',
        borderTop: '1px solid #E5E7EB',
        borderRadius: isFullscreen ? 0 : '0 0 1rem 1rem',
        fontSize: '0.75rem',
        color: '#6B7280',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span>This is a live preview. Generated documents will include full ISO 27001 compliance content.</span>
        <span>Control: {policyId}</span>
      </div>
    </div>
  );
};

export default DocumentPreview;