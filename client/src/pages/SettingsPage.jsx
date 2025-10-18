import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { settingsService } from '../services/settingsService';
import toast from 'react-hot-toast';
import {
  Shield,
  User,
  Mail,
  Briefcase,
  Building2,
  Calendar,
  Activity,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Account details state
  const [accountDetails, setAccountDetails] = useState(null);
  const [loadingAccount, setLoadingAccount] = useState(true);

  // Activity logs state
  const [activityLogs, setActivityLogs] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  // No modal for auth errors; we'll auto-redirect on 401

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Check for token before loading data
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      toast.error('No authentication token found. Please login.');
      navigate('/auth/login');
      return;
    }
    
    // Load data if token exists
    loadAccountDetails();
    loadActivityLogs();
  }, []);

  const loadAccountDetails = async () => {
    try {
      setLoadingAccount(true);
      const data = await settingsService.getAccountDetails();
      setAccountDetails(data);
    } catch (error) {
      console.error('Failed to load account details:', error);
      
      // Handle authentication errors: auto-logout and redirect
      if (error?.response?.status === 401) {
        logout();
        navigate('/auth/login');
        return;
      }
      
      // Only show error toast if not a 401
      toast.error(error?.response?.data?.message || 'Failed to load account details');
    } finally {
      setLoadingAccount(false);
    }
  };

  const loadActivityLogs = async () => {
    try {
      setLoadingActivity(true);
      const data = await settingsService.getActivityLogs();
      setActivityLogs(data.activities || []);
    } catch (error) {
      console.error('Failed to load activity logs:', error);
      
      // Handle authentication errors: auto-logout and redirect
      if (error?.response?.status === 401) {
        logout();
        navigate('/auth/login');
        return;
      }
      
      toast.error(error?.response?.data?.message || 'Failed to load activity logs');
    } finally {
      setLoadingActivity(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    // Validation
    if (!passwordForm.currentPassword) {
      toast.error('Please enter your current password');
      return;
    }

    if (!passwordForm.newPassword) {
      toast.error('Please enter a new password');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      setChangingPassword(true);
      const result = await settingsService.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
        passwordForm.confirmNewPassword
      );

      toast.success(result.message || 'Password updated successfully');
      
      // Clear form
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      });

      // Reload activity logs to show the password change event
      loadActivityLogs();
    } catch (error) {
      console.error('Password change error:', error);
      
      // Handle authentication errors: auto-logout and redirect
      if (error?.response?.status === 401) {
        logout();
        navigate('/auth/login');
        return;
      }
      
      const errorMessage = error?.response?.data?.message || 'Failed to change password';
      toast.error(errorMessage);
    } finally {
      setChangingPassword(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const getActivityIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'success':
        return <CheckCircle2 size={16} color="#10B981" />;
      case 'error':
      case 'failure':
        return <AlertCircle size={16} color="#EF4444" />;
      case 'warning':
        return <AlertCircle size={16} color="#F59E0B" />;
      default:
        return <Info size={16} color="#3B82F6" />;
    }
  };

  const getActivityColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'success':
        return '#D1FAE5';
      case 'error':
      case 'failure':
        return '#FEE2E2';
      case 'warning':
        return '#FEF3C7';
      default:
        return '#DBEAFE';
    }
  };

  return (
    <>
  {/* Auth errors are handled by auto-redirect; no session-expired modal */}
      
      <div style={{ minHeight: '100vh', backgroundColor: '#F3F4F6' }}>
        {/* Header */}
        <div style={{
          backgroundColor: 'white',
          borderBottom: '1px solid #E5E7EB',
          padding: '1rem 2rem'
        }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'transparent',
              border: '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: '#374151'
            }}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: '#111827',
              margin: 0
            }}>
              Organization Settings
            </h1>
          </div>
          <Shield size={32} color="#3B82F6" />
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button
            onClick={() => {/* current page */}}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Settings
          </button>
          <button
            onClick={() => navigate('/user-files')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            User Files
          </button>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: '2rem'
        }}>
          {/* Account Information Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            border: '1px solid #E5E7EB',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #E5E7EB',
              backgroundColor: '#F9FAFB'
            }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <User size={20} />
                Account Information
              </h2>
            </div>

            <div style={{ padding: '1.5rem' }}>
              {loadingAccount ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#6B7280' }}>
                  Loading account details...
                </div>
              ) : accountDetails ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <Mail size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                    <div>
                      <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                        Email (Login ID)
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                        {accountDetails.email}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                        This field cannot be changed
                      </div>
                    </div>
                  </div>

                  {accountDetails.name && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <User size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                          Name
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                          {accountDetails.name}
                        </div>
                      </div>
                    </div>
                  )}

                  {accountDetails.organizationName && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <Building2 size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                          Organization
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                          {accountDetails.organizationName}
                        </div>
                      </div>
                    </div>
                  )}

                  {accountDetails.jobTitle && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <Briefcase size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                          Job Title
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                          {accountDetails.jobTitle}
                        </div>
                      </div>
                    </div>
                  )}

                  {accountDetails.createdAt && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <Calendar size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                          Account Created
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                          {formatDate(accountDetails.createdAt)}
                        </div>
                      </div>
                    </div>
                  )}

                  {accountDetails.lastLogin && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <Clock size={20} color="#6B7280" style={{ marginTop: '0.125rem' }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>
                          Last Login
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '500', color: '#111827' }}>
                          {formatDate(accountDetails.lastLogin)}
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{
                    marginTop: '0.5rem',
                    padding: '1rem',
                    backgroundColor: '#F3F4F6',
                    borderRadius: '0.5rem',
                    display: 'flex',
                    gap: '0.5rem'
                  }}>
                    <div style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: accountDetails.status === 'active' ? '#D1FAE5' : '#FEE2E2',
                      color: accountDetails.status === 'active' ? '#065F46' : '#991B1B',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {accountDetails.status?.toUpperCase() || 'ACTIVE'}
                    </div>
                    {accountDetails.roles?.map((role, idx) => (
                      <div key={idx} style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#DBEAFE',
                        color: '#1E40AF',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {role.toUpperCase()}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#6B7280' }}>
                  No account details available
                </div>
              )}
            </div>
          </div>

          {/* Password Change Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            border: '1px solid #E5E7EB',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #E5E7EB',
              backgroundColor: '#F9FAFB'
            }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Lock size={20} />
                Change Password
              </h2>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Current Password */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Current Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        paddingRight: '3rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        boxSizing: 'border-box'
                      }}
                      placeholder="Enter current password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        color: '#6B7280'
                      }}
                    >
                      {showPasswords.current ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    New Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        paddingRight: '3rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        boxSizing: 'border-box'
                      }}
                      placeholder="Enter new password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        color: '#6B7280'
                      }}
                    >
                      {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '0.25rem' }}>
                    Minimum 6 characters
                  </div>
                </div>

                {/* Confirm New Password */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Confirm New Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordForm.confirmNewPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        paddingRight: '3rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        boxSizing: 'border-box'
                      }}
                      placeholder="Confirm new password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        color: '#6B7280'
                      }}
                    >
                      {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={changingPassword}
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    backgroundColor: changingPassword ? '#9CA3AF' : '#3B82F6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: changingPassword ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Lock size={20} />
                  {changingPassword ? 'Updating Password...' : 'Update Password'}
                </button>

                {/* Security Note */}
                <div style={{
                  padding: '1rem',
                  backgroundColor: '#FEF3C7',
                  border: '1px solid #FCD34D',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  color: '#92400E'
                }}>
                  <strong>Security Note:</strong> After changing your password, you'll remain logged in on this device.
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Activity History Card - Full Width */}
        <div style={{
          marginTop: '2rem',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          border: '1px solid #E5E7EB',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid #E5E7EB',
            backgroundColor: '#F9FAFB'
          }}>
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              color: '#111827',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Activity size={20} />
              Activity History
            </h2>
            <p style={{
              fontSize: '0.875rem',
              color: '#6B7280',
              margin: '0.5rem 0 0 0'
            }}>
              Your recent actions and events in the application
            </p>
          </div>

          <div style={{ padding: '1.5rem' }}>
            {loadingActivity ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6B7280' }}>
                Loading activity logs...
              </div>
            ) : activityLogs.length > 0 ? (
              <div style={{
                maxHeight: '500px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                {activityLogs.map((activity, index) => (
                  <div
                    key={activity.id || index}
                    style={{
                      padding: '1rem',
                      border: '1px solid #E5E7EB',
                      borderRadius: '0.5rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      backgroundColor: getActivityColor(activity.status)
                    }}
                  >
                    <div style={{ marginTop: '0.125rem' }}>
                      {getActivityIcon(activity.status)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '0.25rem'
                      }}>
                        {activity.action}
                      </div>
                      {activity.description && activity.description !== activity.action && (
                        <div style={{
                          fontSize: '0.875rem',
                          color: '#6B7280',
                          marginBottom: '0.25rem'
                        }}>
                          {activity.description}
                        </div>
                      )}
                      <div style={{
                        fontSize: '0.75rem',
                        color: '#9CA3AF',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <Clock size={12} />
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                color: '#6B7280'
              }}>
                <Activity size={48} color="#D1D5DB" style={{ margin: '0 auto 1rem' }} />
                <p style={{ margin: 0, fontSize: '0.875rem' }}>
                  No activity recorded yet
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default SettingsPage;
