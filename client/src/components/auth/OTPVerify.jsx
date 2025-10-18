import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, ArrowLeft, RefreshCw } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const OTPVerify = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [devCode, setDevCode] = useState(null);
  const SHOW_DEV_OTP = Boolean(import.meta.env && import.meta.env.VITE_SHOW_DEV_OTP === 'true');
  const inputRefs = useRef([]);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  const email = location.state?.email;
  const previewUrl = location.state?.previewUrl;
  // Password may be passed from the login page to allow resending OTP when server requires password for existing users
  const password = location.state?.password;

  useEffect(() => {
    if (!email) {
      navigate('/auth/login');
      return;
    }

    inputRefs.current[0]?.focus();

    // In development, check for a locally stored dev OTP and show it only if explicitly enabled
    if (import.meta.env && import.meta.env.DEV && SHOW_DEV_OTP) {
      try {
        const stored = localStorage.getItem(`dev_otp_${email}`);
        if (stored) setDevCode(stored);
      } catch (e) {
        // ignore
      }
    }
  }, [email, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    pastedData.split('').forEach((char, index) => {
      if (index < 6) newOtp[index] = char;
    });
    setOtp(newOtp);
    
    const lastFilledIndex = Math.min(pastedData.length, 5);
    inputRefs.current[lastFilledIndex]?.focus();
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    const otpCode = otp.join('');
    
    if (otpCode.length !== 6) {
      toast.error('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.verifyOTP(email, otpCode);
      
      login(response.user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      });

      toast.success('Login successful!');
      // Redirect based on role returned from the server
      const role = String(response.user?.role || '').toLowerCase();
      if (role === 'admin' || role === 'administrator') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid or expired OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;

    setResendLoading(true);

    try {
      // If server requires password for existing users, include it when requesting a new OTP
      let resp;
      if (!password) {
        // attempt without password first; server will respond with 401 if password is required
        resp = await authService.sendOTP(email);
      } else {
        resp = await authService.sendOTP(email, password);
      }
      
      // Update preview URL if returned
      if (resp && resp.previewUrl) {
        navigate('/auth/verify', { 
          state: { email, password, previewUrl: resp.previewUrl },
          replace: true 
        });
        toast.success('New OTP sent! Click the email preview link above.');
      } else {
        toast.success('New OTP sent to your email!');
      }
      
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error) {
      const msg = error?.response?.data?.message;
      if (msg && msg.toLowerCase().includes('password')) {
        toast.error('Resend failed: server requires your password. Please go back and re-enter password on the login page.');
        navigate('/auth/login');
      } else {
        toast.error('Failed to resend OTP. Please try again.');
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #ffffff 50%, #eef2ff 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '480px',
        width: '100%'
      }}>
        {/* Back Button */}
        <button
          onClick={() => navigate('/auth/login')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: '#6b7280',
            marginBottom: '32px',
            transition: 'color 0.2s ease',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px'
          }}
          onMouseOver={(e) => e.target.style.color = '#111827'}
          onMouseOut={(e) => e.target.style.color = '#6b7280'}
        >
          <ArrowLeft style={{ width: '20px', height: '20px' }} />
          Back to login
        </button>

        {/* Logo & Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '32px'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '64px',
            height: '64px',
            backgroundColor: '#2563eb',
            borderRadius: '16px',
            marginBottom: '16px'
          }}>
            <Shield style={{ width: '32px', height: '32px', color: 'white' }} />
          </div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#111827',
            marginBottom: '8px',
            margin: '0'
          }}>
            Verify your email
          </h1>
          <p style={{
              color: '#6b7280',
              fontSize: '16px',
              margin: '0'
            }}>
            We sent a code to <strong style={{color: '#374151'}}>{email || 'admin@local.com'}</strong>
          </p>

          {previewUrl && (
            <div style={{
              marginTop: '16px',
              fontSize: '14px',
              textAlign: 'center',
              backgroundColor: '#dbeafe',
              border: '1px solid #93c5fd',
              padding: '16px',
              borderRadius: '8px'
            }}>
              <p style={{ color: '#1e40af', margin: '0 0 12px 0', fontWeight: '500' }}>
                📧 Email sent! Click below to view your OTP:
              </p>
              <a 
                href={previewUrl} 
                target="_blank" 
                rel="noreferrer" 
                style={{ 
                  display: 'inline-block',
                  padding: '10px 20px',
                  backgroundColor: '#2563eb', 
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1d4ed8'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#2563eb'}
              >
                Open Email Preview
              </a>
            </div>
          )}
        </div>

        {/* OTP Card */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)',
          padding: '32px',
          border: '1px solid #f3f4f6'
        }}>
          <form onSubmit={handleVerifyOTP} style={{ marginBottom: '0' }}>
            {/* OTP Input Boxes */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '12px',
                textAlign: 'center'
              }}>
                Enter 6-digit code
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'center'
              }}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    style={{
                      width: '48px',
                      height: '56px',
                      textAlign: 'center',
                      fontSize: '20px',
                      fontWeight: '700',
                      border: '2px solid #d1d5db',
                      borderRadius: '8px',
                      transition: 'all 0.2s ease',
                      outline: 'none'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#3b82f6';
                      e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#d1d5db';
                      e.target.style.boxShadow = 'none';
                    }}
                    disabled={loading}
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              style={{
                width: '100%',
                backgroundColor: loading || otp.join('').length !== 6 ? '#9ca3af' : '#2563eb',
                color: 'white',
                fontWeight: '500',
                padding: '12px 16px',
                borderRadius: '8px',
                transition: 'background-color 0.2s ease',
                border: 'none',
                cursor: loading || otp.join('').length !== 6 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '16px'
              }}
              onMouseOver={(e) => {
                if (!loading && otp.join('').length === 6) {
                  e.target.style.backgroundColor = '#1d4ed8';
                }
              }}
              onMouseOut={(e) => {
                if (!loading && otp.join('').length === 6) {
                  e.target.style.backgroundColor = '#2563eb';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid white',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  Verifying...
                </>
              ) : (
                'Verify Code'
              )}
            </button>
          </form>

          {/* Resend OTP */}
          <div style={{
            marginTop: '24px',
            textAlign: 'center'
          }}>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '8px'
            }}>
              Didn't receive the code?
            </p>
            <button
              onClick={handleResendOTP}
              disabled={countdown > 0 || resendLoading}
              style={{
                color: countdown > 0 || resendLoading ? '#9ca3af' : '#2563eb',
                fontWeight: '500',
                fontSize: '14px',
                background: 'none',
                border: 'none',
                cursor: countdown > 0 || resendLoading ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'color 0.2s ease'
              }}
              onMouseOver={(e) => {
                if (!(countdown > 0 || resendLoading)) {
                  e.target.style.color = '#1d4ed8';
                }
              }}
              onMouseOut={(e) => {
                if (!(countdown > 0 || resendLoading)) {
                  e.target.style.color = '#2563eb';
                }
              }}
            >
              {resendLoading ? (
                <>
                  <div style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid #2563eb',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  Sending...
                </>
              ) : countdown > 0 ? (
                `Resend in ${countdown}s`
              ) : (
                <>
                  <RefreshCw style={{ width: '16px', height: '16px' }} />
                  Resend OTP
                </>
              )}
            </button>
          </div>

          {/* Info Box */}
          <div style={{
            marginTop: '24px',
            padding: '16px',
            backgroundColor: '#fffbeb',
            borderRadius: '8px',
            border: '1px solid #fef3c7'
          }}>
            <p style={{
              fontSize: '14px',
              color: '#92400e',
              margin: '0'
            }}>
              <strong>Note:</strong> The code expires in 5 minutes. Check your spam folder if you don't see it.
            </p>
          </div>
        </div>
      </div>

      {/* Add CSS for spinner animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default OTPVerify;