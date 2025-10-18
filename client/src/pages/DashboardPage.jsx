import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  Building2,
  ClipboardCheck,
  FileText,
  Download,
  Settings,
  LogOut,
  
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Users,
  Database,
  Activity
} from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
import organizationService from '../services/organizationService';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => location.state?.activeTab || 'overview');
  // Sidebar is always visible
  const sidebarOpen = true;
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState([
    { label: 'Profile Completion', value: '0%', icon: CheckCircle2, color: '#10B981', bg: '#D1FAE5' },
    { label: 'Policies Generated', value: '0', icon: FileText, color: '#3B82F6', bg: '#DBEAFE' },
    { label: 'Pending Actions', value: '3', icon: Clock, color: '#F59E0B', bg: '#FEF3C7' },
    { label: 'Compliance Score', value: 'N/A', icon: TrendingUp, color: '#8B5CF6', bg: '#EDE9FE' },
  ]);
  const [profileComplete, setProfileComplete] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  const navigationItems = [
    { id: 'overview', name: 'Overview', icon: Activity },
    { id: 'organization', name: 'Organization', icon: Building2 },
    { id: 'assessment', name: 'Assessment', icon: ClipboardCheck },
    { id: 'recommendations', name: 'Recommendations', icon: FileText },
    { id: 'policies', name: 'Policy Builder', icon: FileText },
    { id: 'downloads', name: 'Downloads', icon: Download },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  // Fetch organization stats and profile completion from API
  useEffect(() => {
    const isOrgProfileComplete = (profile) => {
      if (!profile) return false;
      const name = profile.organizationName || profile.companyName || profile.name;
      const industry = profile.industry;
      const size = profile.size || profile.companySize;
      return Boolean(name && industry && size);
    };

    const fetchData = async () => {
      try {
        // Stats
        const response = await organizationService.getOrganizationStats();
        
        // Get organization files stats (generated files count)
        const filesStats = await organizationService.getOrganizationFilesStats();
        const generatedFilesCount = filesStats?.success ? filesStats.data.generatedCount : 0;
        
        if (response && response.success && response.data) {
          const apiStats = response.data;
          setStats([
            { label: 'Profile Completion', value: apiStats.profileCompletion || '0%', icon: CheckCircle2, color: '#10B981', bg: '#D1FAE5' },
            { label: 'Policies Generated', value: generatedFilesCount?.toString() || '0', icon: FileText, color: '#3B82F6', bg: '#DBEAFE', clickable: true },
            { label: 'Pending Actions', value: apiStats.pendingActions?.toString() || '0', icon: Clock, color: '#F59E0B', bg: '#FEF3C7' },
            { label: 'Compliance Score', value: apiStats.complianceScore || 'N/A', icon: TrendingUp, color: '#8B5CF6', bg: '#EDE9FE' },
          ]);
        }

        // Profile
        const profileRes = await organizationService.getOrganizationProfile();
        const profile = profileRes?.data?.profile || profileRes?.data;
        const complete = isOrgProfileComplete(profile);
        setProfileComplete(complete);
        if (complete) {
          try { localStorage.setItem('orgProfile', JSON.stringify(profile)); } catch (_) {}
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();
  }, []);

  const recentActivity = [
    { action: 'Account created', time: '2 hours ago', status: 'success' },
    { action: 'Profile setup pending', time: 'Just now', status: 'pending' },
    { action: 'Assessment not started', time: 'Pending', status: 'warning' },
  ];

  const nextSteps = [
    { step: 'Complete Organization Profile', completed: profileComplete, route: profileComplete ? 'assessment' : 'organization' },
    { step: 'Take Security Assessment', completed: false, route: 'assessment' },
    { step: 'Review Recommendations', completed: false, route: 'recommendations' },
    { step: 'Generate Policy Documents', completed: false, route: 'policies' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
      {/* Sidebar */}
      <aside style={{
        width: '16rem',
        backgroundColor: '#1F2937',
        color: 'white',
        transition: 'none',
        overflow: 'hidden',
        position: 'fixed',
        height: '100vh',
        zIndex: 40
      }}>
        <div style={{ padding: '1.5rem' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <Shield style={{ width: '2rem', height: '2rem', color: '#3B82F6' }} />
            <span style={{ fontSize: '1.125rem', fontWeight: '700' }}>ISO 27001</span>
          </div>

          {/* Navigation */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: isActive ? '#374151' : 'transparent',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                    width: '100%'
                  }}
                  onMouseEnter={(e) => !isActive && (e.target.style.backgroundColor = '#374151')}
                  onMouseLeave={(e) => !isActive && (e.target.style.backgroundColor = 'transparent')}
                >
                  <Icon style={{ width: '1.25rem', height: '1.25rem' }} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              backgroundColor: 'transparent',
              color: '#EF4444',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginTop: '2rem',
              width: '100%',
              textAlign: 'left'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#374151'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            <LogOut style={{ width: '1.25rem', height: '1.25rem' }} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{
        flex: 1,
        marginLeft: '16rem',
        transition: 'none'
      }}>
        {/* Header */}
        <header style={{
          backgroundColor: 'white',
          borderBottom: '1px solid #E5E7EB',
          padding: '1rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {/* Back button: visible when not on overview tab */}
              {activeTab !== 'overview' && (
                <button
                  onClick={() => setActiveTab('overview')}
                  aria-label="Back to overview"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 0.6rem',
                    backgroundColor: '#F3F4F6',
                    border: '1px solid #E5E7EB',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    color: '#111827',
                    fontSize: '0.875rem'
                  }}
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              )}

              {/* Sidebar toggle removed to keep sidebar always visible */}
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
              Dashboard
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Admin-only: button to return to admin dashboard when admin is viewing user dashboard */}
            {user?.role === 'admin' && (
              <div style={{ marginRight: '1rem' }}>
                <button
                  onClick={() => navigate('/admin')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 0.6rem',
                    backgroundColor: '#F3F4F6',
                    border: '1px solid #E5E7EB',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    color: '#111827',
                    fontSize: '0.875rem'
                  }}
                >
                  <ArrowLeft size={14} />
                  Admin Dashboard
                </button>
              </div>
            )}
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {user?.organizationName || user?.name || 'User'}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: 0 }}>
                {user?.organizationName ? (user?.email || '') : (user?.email || 'user@company.com')}
              </p>
            </div>
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              backgroundColor: '#3B82F6',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: '600'
            }}>
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main style={{ padding: '1.5rem' }}>
          {activeTab === 'overview' && (
            <div>
              {/* Stats Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  const isClickable = stat.clickable;
                  return (
                    <div 
                      key={index} 
                      onClick={() => {
                        if (isClickable && stat.label === 'Policies Generated') {
                          navigate('/user-files');
                        }
                      }}
                      style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                        cursor: isClickable ? 'pointer' : 'default',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => isClickable && (e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.15)')}
                      onMouseLeave={(e) => isClickable && (e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)')}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                            {stat.label}
                          </p>
                          <p style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                            {stat.value}
                          </p>
                          {isClickable && (
                            <p style={{ color: '#3B82F6', fontSize: '0.75rem', margin: '0.5rem 0 0 0', fontWeight: '500' }}>
                              Click to view files →
                            </p>
                          )}
                        </div>
                        <div style={{
                          width: '3rem',
                          height: '3rem',
                          backgroundColor: stat.bg,
                          borderRadius: '0.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Icon style={{ width: '1.5rem', height: '1.5rem', color: stat.color }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                {/* Next Steps */}
                <div style={{
                  backgroundColor: 'white',
                  padding: '1.5rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #E5E7EB'
                }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>
                    Next Steps
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {nextSteps.map((item, index) => (
                      <div key={index} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '1rem',
                        backgroundColor: '#F9FAFB',
                        borderRadius: '0.5rem',
                        cursor: 'pointer'
                      }}
                      onClick={() => setActiveTab(item.route)}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                      >
                        <div style={{
                          width: '1.5rem',
                          height: '1.5rem',
                          borderRadius: '50%',
                          border: '2px solid #D1D5DB',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {item.completed && <div style={{
                            width: '0.75rem',
                            height: '0.75rem',
                            backgroundColor: '#10B981',
                            borderRadius: '50%'
                          }} />}
                        </div>
                        <span style={{ flex: 1, fontSize: '0.875rem', color: '#374151' }}>
                          {item.step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div style={{
                  backgroundColor: 'white',
                  padding: '1.5rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #E5E7EB'
                }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>
                    Recent Activity
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {recentActivity.map((activity, index) => (
                      <div key={index} style={{ display: 'flex', gap: '0.75rem' }}>
                        <div style={{
                          width: '2rem',
                          height: '2rem',
                          borderRadius: '50%',
                          backgroundColor: activity.status === 'success' ? '#D1FAE5' : 
                                          activity.status === 'warning' ? '#FEF3C7' : '#DBEAFE',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {activity.status === 'success' ? 
                            <CheckCircle2 size={16} color="#10B981" /> :
                            activity.status === 'warning' ?
                            <AlertCircle size={16} color="#F59E0B" /> :
                            <Clock size={16} color="#3B82F6" />
                          }
                        </div>
                        <div>
                          <p style={{ fontSize: '0.875rem', color: '#111827', margin: '0 0 0.25rem 0' }}>
                            {activity.action}
                          </p>
                          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: 0 }}>
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'organization' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Organization Profile
              </h2>
              {profileComplete ? (
                <div>
                  <p style={{ color: '#065F46', background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                    Your Organization Profile is already completed. You can proceed to the Assessment.
                  </p>
                  <button
                    onClick={() => {
                      toast.success('Organization profile already completed. Redirecting to Assessment…');
                      navigate('/assessment', { state: { returnTab: 'assessment' } });
                    }}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#10B981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Go to Assessment
                  </button>
                </div>
              ) : (
                <>
                  <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                    Set up your organization details to receive tailored policy recommendations.
                  </p>
                  <button
                    onClick={() => navigate('/organization', { state: { returnTab: 'organization' } })}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    Complete Organization Profile
                  </button>
                </>
              )}
            </div>
          )}

          {activeTab === 'assessment' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Security Assessment
              </h2>
              <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                Take a comprehensive assessment to identify your security requirements.
              </p>
              <button
                      onClick={() => navigate('/assessment', { state: { returnTab: 'assessment' } })}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#3B82F6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Start Assessment
              </button>
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Policy Recommendations
              </h2>
              <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                View AI-powered recommendations for your ISO 27001 compliance.
              </p>
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#FEF3C7',
                border: '1px solid #FDE68A',
                borderRadius: '0.5rem'
              }}>
                <p style={{ fontSize: '0.875rem', color: '#92400E', margin: 0 }}>
                  Complete your organization profile and assessment first to receive recommendations.
                </p>
                <div style={{ marginTop: '1rem' }}>
                  <button
                    onClick={() => navigate('/recommendations', { state: { returnTab: 'recommendations' } })}
                    style={{
                      marginTop: '0.75rem',
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    View Recommendations
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'policies' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Policy Builder
              </h2>
              <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                Customize and generate your ISO 27001 policy documents.
              </p>
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#DBEAFE',
                border: '1px solid #BFDBFE',
                borderRadius: '0.5rem'
              }}>
                <p style={{ fontSize: '0.875rem', color: '#1E40AF', margin: 0 }}>
                  Policy builder will be available after completing the assessment.
                </p>
                <div style={{ marginTop: '1rem' }}>
                  <button
                    onClick={() => navigate('/policy-builder', { state: { returnTab: 'policies' } })}
                    style={{
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Open Policy Builder
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'downloads' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Downloads
              </h2>
              <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                Access and download your generated policy documents.
              </p>
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Download size={64} color="#9CA3AF" style={{ margin: '0 auto 1rem' }} />
                <p style={{ color: '#6B7280', fontSize: '0.875rem' }}>
                  No documents generated yet. Complete your assessment to generate policies.
                </p>
                <div style={{ marginTop: '1rem' }}>
                  <button
                    onClick={() => navigate('/downloads', { state: { returnTab: 'downloads' } })}
                    style={{
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Open Downloads
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                Settings
              </h2>
              <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
                Manage your account details, security, and view activity history.
              </p>
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#DBEAFE',
                border: '1px solid #BFDBFE',
                borderRadius: '0.5rem'
              }}>
                <p style={{ fontSize: '0.875rem', color: '#1E40AF', margin: 0, marginBottom: '1rem' }}>
                  Access your comprehensive organization settings page to manage account information, change password, and view activity logs.
                </p>
                <div style={{ marginTop: '1rem' }}>
                  <button
                    onClick={() => navigate('/settings')}
                    style={{
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#3B82F6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <Settings size={16} />
                    Open Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;