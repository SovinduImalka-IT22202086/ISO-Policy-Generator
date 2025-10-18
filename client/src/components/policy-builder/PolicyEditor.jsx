import { useState } from 'react';
import { Edit3, Save, X, Eye, EyeOff, Type, Bold, Italic, List } from 'lucide-react';
import toast from 'react-hot-toast';

const PolicyEditor = ({ policyId, initialContent, onSave, onCancel }) => {
  const [content, setContent] = useState(initialContent || '');
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleSave = () => {
    if (!content.trim()) {
      toast.error('Content cannot be empty');
      return;
    }

    toast.success('Policy content saved!');
    if (onSave) onSave(content);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (window.confirm('Discard changes?')) {
      setContent(initialContent || '');
      setIsEditing(false);
      if (onCancel) onCancel();
    }
  };

  const insertText = (before, after = '') => {
    const textarea = document.getElementById('policy-editor');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newContent = content.substring(0, start) + before + selectedText + after + content.substring(end);
    setContent(newContent);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '1rem',
      border: '1px solid #E5E7EB',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '1rem 1.5rem',
        backgroundColor: '#F9FAFB',
        borderBottom: '1px solid #E5E7EB',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Edit3 size={18} color="#6B7280" />
          <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', margin: 0 }}>
            Policy Editor
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#3B82F6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              <Edit3 size={14} />
              Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => setShowPreview(!showPreview)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: 'white',
                  color: '#6B7280',
                  border: '1px solid #D1D5DB',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                {showPreview ? 'Hide' : 'Preview'}
              </button>
              <button
                onClick={handleCancel}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: 'white',
                  color: '#6B7280',
                  border: '1px solid #D1D5DB',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                <X size={14} />
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#10B981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                <Save size={14} />
                Save
              </button>
            </>
          )}
        </div>
      </div>

      {/* Toolbar (visible when editing) */}
      {isEditing && (
        <div style={{
          padding: '0.75rem 1.5rem',
          backgroundColor: '#F9FAFB',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => insertText('**', '**')}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Bold"
          >
            <Bold size={14} />
          </button>
          <button
            onClick={() => insertText('*', '*')}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Italic"
          >
            <Italic size={14} />
          </button>
          <button
            onClick={() => insertText('# ', '')}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Heading"
          >
            <Type size={14} />
          </button>
          <button
            onClick={() => insertText('- ', '')}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="List"
          >
            <List size={14} />
          </button>
        </div>
      )}

      {/* Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: showPreview ? '1fr 1fr' : '1fr' }}>
        {/* Editor */}
        {(!showPreview || isEditing) && (
          <div style={{ borderRight: showPreview ? '1px solid #E5E7EB' : 'none' }}>
            <textarea
              id="policy-editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={!isEditing}
              placeholder="Enter policy content here..."
              style={{
                width: '100%',
                minHeight: '500px',
                padding: '1.5rem',
                border: 'none',
                outline: 'none',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                lineHeight: '1.6',
                resize: 'vertical',
                backgroundColor: isEditing ? 'white' : '#F9FAFB',
                color: '#374151'
              }}
            />
          </div>
        )}

        {/* Preview */}
        {showPreview && (
          <div style={{
            padding: '1.5rem',
            backgroundColor: '#FAFAFA',
            minHeight: '500px',
            overflowY: 'auto'
          }}>
            <div style={{
              fontFamily: 'Georgia, serif',
              fontSize: '0.875rem',
              lineHeight: '1.8',
              color: '#374151'
            }}>
              <pre style={{
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word',
                fontFamily: 'Georgia, serif',
                margin: 0
              }}>
                {content || 'Nothing to preview...'}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '0.75rem 1.5rem',
        backgroundColor: '#F9FAFB',
        borderTop: '1px solid #E5E7EB',
        fontSize: '0.75rem',
        color: '#6B7280'
      }}>
        {isEditing ? (
          <span>{content.length} characters • Use markdown formatting for better structure</span>
        ) : (
          <span>Click Edit to modify policy content</span>
        )}
      </div>
    </div>
  );
};

export default PolicyEditor;