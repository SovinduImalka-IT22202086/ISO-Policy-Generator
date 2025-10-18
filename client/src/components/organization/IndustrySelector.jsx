import React, { useEffect, useState } from 'react';
import organizationService from '../../services/organizationService';

const IndustrySelector = ({ selectedIndustry, onIndustryChange }) => {
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const resp = await organizationService.getIndustries();
        if (!mounted) return;
        if (resp?.success && Array.isArray(resp.data)) setIndustries(resp.data);
        else setIndustries([]);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || 'Failed to load industries');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const list = industries.length ? industries : [
    { value: 'healthcare', label: 'Healthcare', icon: '🏥', description: 'Hospitals, clinics, health tech' },
    { value: 'finance', label: 'Finance & Banking', icon: '💳', description: 'Banks, fintech, payment processors' },
    { value: 'technology', label: 'Technology/SaaS', icon: '💻', description: 'Software companies, cloud services' }
  ];

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Primary Industry</h3>
        <p style={{ fontSize: 14, color: '#6B7280' }}>Select your primary industry to get relevant ISO 27001 controls</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {loading && <div style={{ gridColumn: '1/-1', color: '#6B7280' }}>Loading industries…</div>}
        {error && <div style={{ gridColumn: '1/-1', color: '#DC2626' }}>{error}</div>}

        {list.map((industry) => (
          <div
            key={industry.value}
            onClick={() => onIndustryChange(industry.value)}
            style={{
              border: selectedIndustry === industry.value ? '2px solid #4F46E5' : '2px solid #E5E7EB',
              borderRadius: 12,
              padding: 20,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: selectedIndustry === industry.value ? '#EEF2FF' : '#FFFFFF',
              position: 'relative',
              minHeight: 120
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ fontSize: 24 }}>{industry.icon || '🏢'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 4 }}>{industry.label}</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>{industry.description}</div>
              </div>
            </div>

            {selectedIndustry === industry.value && (
              <div style={{ position: 'absolute', top: 12, right: 12, width: 20, height: 20, backgroundColor: '#4F46E5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedIndustry && (
        <div style={{ marginTop: 16, padding: '12px 16px', backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 8 }}>
          <div style={{ fontSize: 14, color: '#0369A1', fontWeight: 500 }}>Industry Selected: {list.find((i) => i.value === selectedIndustry)?.label}</div>
        </div>
      )}
    </div>
  );
};

export default IndustrySelector;