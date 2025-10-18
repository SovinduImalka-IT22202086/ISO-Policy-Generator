import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, Users, MapPin, Cloud, Server, Shield, ArrowRight, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import organizationService from '../services/organizationService';
import WorkflowProgress from '../components/common/WorkflowProgress';

const OrganizationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTab = location.state?.returnTab || null;
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [formData, setFormData] = useState({
    organizationName: '',
    industry: '',
    size: '',
    countries: [],
    cloudStack: [],
    onPrem: false,
    regulations: []
  });

  const industries = ['Healthcare', 'Finance', 'Software', 'Education', 'Manufacturing', 'Retail', 'Other'];
  const sizes = ['1-10', '11-50', '51-200', '201-500', '500+'];
  const cloudProviders = ['AWS', 'Azure', 'GCP', 'Other'];
  const regulations = ['ISO 27001:2022', 'GDPR', 'HIPAA', 'PCI DSS', 'SOC 2', 'Local Law'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.organizationName || !formData.industry || !formData.size) {
      toast.error('Please fill in all required fields (Organization name, Industry, Size)');
      return;
    }
    (async () => {
      try {
        // Ensure server expects organizationName property
        const payload = { ...formData, organizationName: formData.organizationName };
        const res = await organizationService.saveOrganizationProfile(payload);
        if (res && res.success) {
          toast.success('Organization profile saved! 📋 Next: Complete Assessment');
          // WORKFLOW: Step 1 (Organization) → Step 2 (Assessment)
          navigate('/assessment', { state: { fromOrganization: true } });
        } else {
          toast.error(res?.error?.message || 'Failed to save organization profile');
        }
      } catch (err) {
        console.error('Save organization error', err);
        toast.error('Failed to save organization profile');
      }
    })();
  };

  useEffect(() => {
    (async () => {
      setIsCheckingProfile(true);
      try {
        // First try to get existing profile from backend
        const res = await organizationService.getOrganizationProfile();
        if (res && res.success && res.data) {
          const profile = res.data.profile || res.data;
          
          // Check if profile is complete (has required fields)
          const isComplete = profile && 
            profile.organizationName && 
            profile.industry && 
            (profile.size || profile.companySize);
          
          if (isComplete) {
            // Show message and redirect to assessment
            toast.success('You have already completed your organization profile.', {
              duration: 3000,
              icon: '✓'
            });
            
            setTimeout(() => {
              navigate('/assessment', { replace: true });
            }, 1500);
            return;
          }
          
          // Profile exists but incomplete - load it for editing
          if (profile) {
            setFormData(prev => ({ ...prev, ...profile }));
          }
        }
        
        // No profile or incomplete - allow form to render
        setIsCheckingProfile(false);
      } catch (err) {
        console.error('Error checking profile:', err);
        // Allow form to render on error
        setIsCheckingProfile(false);
      }
    })();
  }, [navigate]);

  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    outline: 'none'
  };

  // Show loading state while checking profile
  if (isCheckingProfile) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '3rem', 
            height: '3rem', 
            border: '4px solid #E5E7EB', 
            borderTop: '4px solid #3B82F6', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <p style={{ color: '#6B7280' }}>Checking your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', padding: '2rem' }}>
      <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
        <WorkflowProgress currentStep={1} />
        
        <button
          onClick={() => {
            if (returnTab) {
              navigate('/dashboard', { state: { activeTab: returnTab } });
            } else {
              navigate('/dashboard');
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#6B7280',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            marginBottom: '2rem',
            fontSize: '0.875rem'
          }}
        >
          <ArrowLeft size={20} />
          Back to Organization
        </button>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '1rem',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>
              Organization Profile
            </h1>
            <p style={{ color: '#6B7280' }}>
              Tell us about your organization to receive tailored ISO 27001 recommendations
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Organization Name */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Organization Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                value={formData.organizationName}
                onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                placeholder="Your company or organization name"
                style={inputStyle}
              />
            </div>
            {/* Industry */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Primary Industry <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                style={inputStyle}
              >
                <option value="">Select industry</option>
                {industries.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            {/* Company Size */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Company Size <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.75rem' }}>
                {sizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFormData({ ...formData, size })}
                    style={{
                      padding: '0.75rem',
                      border: `2px solid ${formData.size === size ? '#3B82F6' : '#D1D5DB'}`,
                      borderRadius: '0.5rem',
                      backgroundColor: formData.size === size ? '#EFF6FF' : 'white',
                      color: formData.size === size ? '#3B82F6' : '#374151',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '0.875rem'
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Cloud Providers */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Cloud Providers
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem' }}>
                {cloudProviders.map(provider => (
                  <label key={provider} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.cloudStack.includes(provider)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, cloudStack: [...formData.cloudStack, provider] });
                        } else {
                          setFormData({ ...formData, cloudStack: formData.cloudStack.filter(p => p !== provider) });
                        }
                      }}
                      style={{ width: '1.25rem', height: '1.25rem' }}
                    />
                    <span style={{ fontSize: '0.875rem' }}>{provider}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* On-Premises */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.onPrem}
                  onChange={(e) => setFormData({ ...formData, onPrem: e.target.checked })}
                  style={{ width: '1.25rem', height: '1.25rem' }}
                />
                <span style={{ fontSize: '0.875rem' }}>We use on-premises infrastructure</span>
              </label>
            </div>

            {/* Regulations */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Applicable Regulations
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
                {regulations.map(reg => (
                  <label key={reg} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.regulations.includes(reg)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, regulations: [...formData.regulations, reg] });
                        } else {
                          setFormData({ ...formData, regulations: formData.regulations.filter(r => r !== reg) });
                        }
                      }}
                      style={{ width: '1.25rem', height: '1.25rem' }}
                    />
                    <span style={{ fontSize: '0.875rem' }}>{reg}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                width: '100%',
                padding: '0.875rem',
                backgroundColor: '#3B82F6',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Save & Continue
              <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OrganizationPage;