import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, ArrowRight, Shield } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const Login = () => {
  const FIXED_ADMIN_EMAIL = null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  // admin username/password UI removed — login is only via OTP to the fixed admin email

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!email || !validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!password || password.length < 6) {
      toast.error('Please enter your password (minimum 6 characters)');
      return;
    }
    setLoading(true);

    try {
  const resp = await authService.sendOTP(email, password);

      if (resp && resp.previewUrl) {
        toast.success('OTP email sent! Click the link on the next page to view it.', { duration: 4000 });
      } else {
        toast.success(`An OTP was sent to ${email}. It expires in 5 minutes.`);
      }

  // Pass password and optional previewUrl so verify page can show dev email preview link
  navigate('/auth/verify', { state: { email, password, previewUrl: resp?.previewUrl } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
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
      <div style={{ width: '100%', maxWidth: '28rem' }}>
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
            ISO 27001 Policy Generator
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1rem' }}>
            Sign in to generate customized compliance policies
          </p>
        </div>

        {/* Login Card */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          padding: '2rem',
          border: '1px solid #F3F4F6'
        }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '0.5rem'
            }}>
              Welcome back
            </h2>
      <p style={{ color: '#6B7280', fontSize: '0.875rem' }}>
        Enter your email and password below and we'll send a one-time code to sign in.
      </p>
          </div>

          <form onSubmit={handleSendOTP}>
            {/* Email input */}
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="email" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '0.75rem',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none'
                }}>
                  <Mail style={{ width: '1.25rem', height: '1.25rem', color: '#9CA3AF' }} />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@company.com"
                  disabled={loading}
                  style={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    paddingLeft: '3rem',
                    paddingRight: '0.75rem',
                    paddingTop: '0.75rem',
                    paddingBottom: '0.75rem',
                    border: '1px solid #E5E7EB',
                    borderRadius: '0.75rem',
                    fontSize: '0.95rem',
                    transition: 'all 0.2s',
                    backgroundColor: loading ? '#F9FAFB' : '#FFFFFF',
                    cursor: loading ? 'not-allowed' : 'text',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Password input */}
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="password" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={loading}
                style={{
                  display: 'block',
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.75rem',
                  border: '1px solid #E5E7EB',
                  borderRadius: '0.75rem',
                  fontSize: '0.95rem',
                  transition: 'all 0.2s',
                  backgroundColor: loading ? '#F9FAFB' : '#FFFFFF',
                  cursor: loading ? 'not-allowed' : 'text',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '0.75rem' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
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
                    Sending OTP...
                  </>
                ) : (
                  <>
                    Send OTP
                    <ArrowRight style={{ width: '1.25rem', height: '1.25rem' }} />
                  </>
                )}
              </button>

              {/* Removed 'Use admin' quick action to rely on DB-based role detection */}
            </div>
          </form>

          {/* Sign Up Link */}
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.875rem', color: '#6B7280' }}>
              Don't have an account?{' '}
              <Link 
                to="/auth/signup"
                style={{
                  color: '#2563EB',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Create organization account
              </Link>
            </p>
          </div>

          {/* Admin username/password and demo sign-in removed — only OTP to admin@local.com is allowed */}

          {/* Info Box */}
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            backgroundColor: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: '0.5rem'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#1E40AF', margin: 0 }}>
              <strong>Secure login:</strong> After you enter your password we'll send a 6-digit code to your email that expires in 5 minutes.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          fontSize: '0.875rem',
          color: '#6B7280'
        }}>
          <p style={{ margin: 0 }}>Protected by enterprise-grade security</p>
        </div>
      </div>

      {/* Add keyframe animation for spinner */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;