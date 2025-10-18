import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Building2, User, ArrowRight, Shield, ArrowLeft } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const SignUp = () => {
  const [formData, setFormData] = useState({
    organizationName: '',
    contactPersonName: '',
    email: '',
    jobTitle: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.organizationName.trim()) {
      toast.error('Please enter your organization name');
      return;
    }

    if (!formData.contactPersonName.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    if (!validateEmail(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const resp = await authService.signUp({
        organizationName: formData.organizationName,
        contactPersonName: formData.contactPersonName,
        email: formData.email,
        jobTitle: formData.jobTitle,
        password: formData.password
      });

      toast.success('Registration successful! OTP sent to your email.');
      navigate('/auth/verify', { 
        state: { 
          email: formData.email,
          isNewUser: true,
          // pass password so verify can resend if needed
          password: formData.password
        } 
      });
    } catch (error) {
      const status = error.response?.status;
      if (status === 422 || status === 409) {
        const errs = error.response?.data?.errors || {};
        // show first error message if available
        const first = Object.values(errs)[0];
        toast.error(first || error.response?.data?.message || 'Registration failed');
      } else {
        const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '0.75rem',
    paddingLeft: '2.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    transition: 'all 0.2s',
    backgroundColor: loading ? '#F9FAFB' : 'white',
    cursor: loading ? 'not-allowed' : 'text',
    outline: 'none',
    boxSizing: 'border-box'
  };

  const iconContainerStyle = {
    position: 'absolute',
    top: '50%',
    left: '0.75rem',
    transform: 'translateY(-50%)',
    pointerEvents: 'none'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 50%, #EEF2FF 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{ width: '100%', maxWidth: '42rem' }}>
        {/* Back to Login */}
        <Link
          to="/auth/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#6B7280',
            textDecoration: 'none',
            marginBottom: '2rem',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.color = '#111827'}
          onMouseLeave={(e) => e.target.style.color = '#6B7280'}
        >
          <ArrowLeft style={{ width: '1.25rem', height: '1.25rem' }} />
          Back to login
        </Link>

        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '4rem',
            height: '4rem',
            backgroundColor: '#2563EB',
            borderRadius: '1rem',
            marginBottom: '1rem'
          }}>
            <Shield style={{ width: '2rem', height: '2rem', color: 'white' }} />
          </div>
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: '700',
            color: '#111827',
            marginBottom: '0.5rem',
            lineHeight: '1.2'
          }}>
            Create Organization Account
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1rem', margin: 0 }}>
            Get started with ISO 27001 compliance management
          </p>
        </div>

        {/* Sign Up Card */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          padding: '2rem',
          border: '1px solid #F3F4F6'
        }}>
          <form onSubmit={handleSubmit}>
            {/* Organization Name */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="organizationName" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Organization Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <div style={iconContainerStyle}>
                  <Building2 style={{ width: '1.25rem', height: '1.25rem', color: '#9CA3AF' }} />
                </div>
                <input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  value={formData.organizationName}
                  onChange={handleChange}
                  placeholder="Acme Corporation Ltd."
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3B82F6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Contact Person Name */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="contactPersonName" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Your Full Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <div style={iconContainerStyle}>
                  <User style={{ width: '1.25rem', height: '1.25rem', color: '#9CA3AF' }} />
                </div>
                <input
                  id="contactPersonName"
                  name="contactPersonName"
                  type="text"
                  value={formData.contactPersonName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3B82F6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="email" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Work Email <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <div style={iconContainerStyle}>
                  <Mail style={{ width: '1.25rem', height: '1.25rem', color: '#9CA3AF' }} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
            onChange={handleChange}
                  placeholder="john@company.com"
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3B82F6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Job Title */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="jobTitle" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Job Title <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>(Optional)</span>
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="CTO, CISO, IT Manager, etc."
                disabled={loading}
                style={{
                  ...inputStyle,
                  paddingLeft: '0.75rem'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#3B82F6';
                  e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#D1D5DB';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="password" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Password <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Choose a secure password"
                disabled={loading}
                style={inputStyle}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                width: '100%',
                padding: '0.75rem 1rem',
                backgroundColor: '#2563EB',
                color: 'white',
                fontWeight: '500',
                fontSize: '0.875rem',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? '0.5' : '1',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#1D4ED8')}
              onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#2563EB')}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '1.25rem',
                    height: '1.25rem',
                    border: '2px solid white',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite'
                  }} />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight style={{ width: '1.25rem', height: '1.25rem' }} />
                </>
              )}
            </button>
          </form>

          {/* Terms & Privacy */}
          <p style={{
            marginTop: '1.5rem',
            fontSize: '0.75rem',
            textAlign: 'center',
            color: '#6B7280',
            margin: '1.5rem 0 1rem 0'
          }}>
            By creating an account, you agree to our{' '}
            <a href="#" style={{ color: '#2563EB', textDecoration: 'none' }}>Terms of Service</a>
            {' '}and{' '}
            <a href="#" style={{ color: '#2563EB', textDecoration: 'none' }}>Privacy Policy</a>
          </p>

          {/* Already have account */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: 0 }}>
              Already have an account?{' '}
              <Link 
                to="/auth/login"
                style={{
                  color: '#2563EB',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div style={{
          marginTop: '2rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem'
        }}>
          {[
            { title: 'Smart Recommendations', desc: 'AI-powered policy suggestions' },
            { title: 'Industry-Specific', desc: 'Tailored for your sector' },
            { title: 'Ready-to-Use', desc: 'Download in PDF/DOCX' }
          ].map((feature, index) => (
            <div key={index} style={{
              backgroundColor: 'rgba(255, 255, 255, 0.5)',
              backdropFilter: 'blur(10px)',
              borderRadius: '0.5rem',
              padding: '1rem',
              border: '1px solid #E5E7EB'
            }}>
              <div style={{ color: '#2563EB', marginBottom: '0.5rem', fontSize: '1.25rem' }}>✓</div>
              <h3 style={{
                fontWeight: '500',
                color: '#111827',
                fontSize: '0.875rem',
                marginBottom: '0.25rem',
                margin: '0 0 0.25rem 0'
              }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: 0 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Add keyframe animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SignUp;