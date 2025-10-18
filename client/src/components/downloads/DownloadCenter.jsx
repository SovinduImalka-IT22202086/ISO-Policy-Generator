import { Download, Archive, Filter, Search, SortAsc } from 'lucide-react';
import toast from 'react-hot-toast';

const DownloadCenter = ({ onDownloadAll, totalDocuments = 0, totalSize = '0 MB', searchQuery, setSearchQuery, filterFormat, setFilterFormat, sortBy, setSortBy }) => {

  const handleDownloadAll = () => {
    toast.loading('Preparing ZIP archive...', { id: 'download-all' });
    setTimeout(() => {
      toast.success('Download started!', { id: 'download-all' });
      if (onDownloadAll) onDownloadAll();
    }, 1500);
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '0.75rem',
      border: '1px solid #E5E7EB',
      marginBottom: '1.5rem'
    }}>
      {/* Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
        padding: '1rem',
        backgroundColor: '#F9FAFB',
        borderRadius: '0.5rem'
      }}>
        <div>
          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '0 0 0.25rem 0' }}>
            Total Documents
          </p>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
            {totalDocuments}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '0 0 0.25rem 0' }}>
            Total Size
          </p>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
            {totalSize}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '0 0 0.25rem 0' }}>
            Last Updated
          </p>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
            Today
          </p>
        </div>
      </div>

      {/* Actions Row */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 300px' }}>
          <Search
            size={18}
            color="#9CA3AF"
            style={{
              position: 'absolute',
              left: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none'
            }}
          />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.625rem 0.75rem 0.625rem 2.5rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
            onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
          />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            value={filterFormat}
            onChange={(e) => setFilterFormat && setFilterFormat(e.target.value)}
            style={{
              padding: '0.625rem 2rem 0.625rem 0.75rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Formats</option>
            <option value="pdf">PDF Only</option>
            <option value="docx">DOCX Only</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy && setSortBy(e.target.value)}
            style={{
              padding: '0.625rem 2rem 0.625rem 0.75rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="date">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="size">Sort by Size</option>
          </select>

          <button
            onClick={handleDownloadAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.25rem',
              backgroundColor: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '0.875rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2563EB'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#3B82F6'}
          >
            <Archive size={18} />
            Download All (ZIP)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DownloadCenter;