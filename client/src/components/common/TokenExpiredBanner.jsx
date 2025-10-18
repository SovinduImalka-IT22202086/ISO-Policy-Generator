import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, LogOut, RefreshCw } from 'lucide-react';

const TokenExpiredBanner = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleRelogin = () => {
    // Clear all auth data
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    // Redirect to login
    navigate('/auth/login');
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        padding: '2rem',
        maxWidth: '500px',
        margin: '1rem',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{
            padding: '0.75rem',
            backgroundColor: '#FEE2E2',
            borderRadius: '50%'
          }}>
            <AlertCircle size={32} color="#DC2626" />
          </div>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#111827',
            margin: 0
          }}>
            Session Expired
          </h2>
        </div>

        <p style={{
          color: '#6B7280',
          marginBottom: '1rem',
          lineHeight: '1.6'
        }}>
          Your authentication token has expired or is invalid. This can happen when:
        </p>

        <ul style={{
          color: '#6B7280',
          marginBottom: '1.5rem',
          paddingLeft: '1.5rem',
          lineHeight: '1.8'
        }}>
          <li>The server was recently restarted</li>
          <li>You haven't logged in recently</li>
          <li>Your session has timed out</li>
        </ul>

        <div style={{
          padding: '1rem',
          backgroundColor: '#DBEAFE',
          border: '1px solid #93C5FD',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem'
        }}>
          <p style={{
            fontSize: '0.875rem',
            color: '#1E40AF',
            margin: 0,
            fontWeight: '500'
          }}>
            <strong>Solution:</strong> Please logout and login again to get a fresh authentication token.
          </p>
        </div>

        <div style={{
          display: 'flex',
          gap: '1rem'
        }}>
          <button
            onClick={handleRelogin}
            style={{
              flex: 1,
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <RefreshCw size={20} />
            Login Again
          </button>
          
          {onLogout && (
            <button
              onClick={() => {
                onLogout();
                navigate('/auth/login');
              }}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: 'transparent',
                color: '#6B7280',
                border: '1px solid #D1D5DB',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <LogOut size={20} />
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenExpiredBanner;
