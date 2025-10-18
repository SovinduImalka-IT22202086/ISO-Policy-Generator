import React from 'react';
import { 
  Home, 
  Building, 
  ClipboardList, 
  Lightbulb, 
  FileEdit, 
  Download,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';

const Sidebar = ({ currentPage, onNavigate, stats }) => {
  const menuItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      current: currentPage === 'dashboard'
    },
    {
      name: 'Organization',
      href: '/organization',
      icon: Building,
      current: currentPage === 'organization'
    },
    {
      name: 'Assessment',
      href: '/assessment',
      icon: ClipboardList,
      current: currentPage === 'assessment'
    },
    {
      name: 'Recommendations',
      href: '/recommendations',
      icon: Lightbulb,
      current: currentPage === 'recommendations'
    },
    {
      name: 'Policy Builder',
      href: '/policy-builder',
      icon: FileEdit,
      current: currentPage === 'policy-builder'
    },
    {
      name: 'Downloads',
      href: '/downloads',
      icon: Download,
      current: currentPage === 'downloads'
    },
  ];

  const progressItems = [
    {
      label: 'Profile Complete',
      value: stats?.profileComplete ? 100 : 0,
      icon: CheckCircle,
      color: '#059669'
    },
    {
      label: 'Assessment Done',
      value: stats?.assessmentComplete ? 100 : 0,
      icon: ClipboardList,
      color: '#D97706'
    },
    {
      label: 'Policies Selected',
      value: stats?.policiesSelected || 0,
      icon: Lightbulb,
      color: '#4F46E5'
    },
    {
      label: 'Documents Ready',
      value: stats?.documentsReady || 0,
      icon: Download,
      color: '#7C3AED'
    }
  ];

  return (
    <aside style={{
      width: '280px',
      backgroundColor: '#FFFFFF',
      borderRight: '1px solid #E5E7EB',
      height: '100vh',
      position: 'sticky',
      top: 0,
      overflowY: 'auto'
    }}>
      {/* Navigation Menu */}
      <nav style={{
        padding: '24px 0'
      }}>
        <div style={{
          padding: '0 20px 20px 20px',
          borderBottom: '1px solid #F3F4F6'
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '16px'
          }}>
            Navigation
          </h3>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => onNavigate(item.href)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: item.current ? '#EEF2FF' : 'transparent',
                    color: item.current ? '#4F46E5' : '#6B7280',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    width: '100%'
                  }}
                  onMouseEnter={(e) => {
                    if (!item.current) {
                      e.target.style.backgroundColor = '#F9FAFB';
                      e.target.style.color = '#374151';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!item.current) {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#6B7280';
                    }
                  }}
                >
                  <IconComponent style={{ 
                    width: '18px', 
                    height: '18px',
                    color: item.current ? '#4F46E5' : 'inherit'
                  }} />
                  {item.name}
                  {item.current && (
                    <div style={{
                      marginLeft: 'auto',
                      width: '6px',
                      height: '6px',
                      backgroundColor: '#4F46E5',
                      borderRadius: '50%'
                    }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress Overview */}
        <div style={{
          padding: '20px'
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '16px'
          }}>
            Progress Overview
          </h3>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {progressItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <div key={index}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <IconComponent style={{ 
                        width: '14px', 
                        height: '14px',
                        color: item.color
                      }} />
                      <span style={{
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#374151'
                      }}>
                        {item.label}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: item.color
                    }}>
                      {item.value}%
                    </span>
                  </div>
                  
                  <div style={{
                    width: '100%',
                    height: '4px',
                    backgroundColor: '#F3F4F6',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${item.value}%`,
                      height: '100%',
                      backgroundColor: item.color,
                      borderRadius: '2px',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid #F3F4F6'
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '12px'
          }}>
            Quick Stats
          </h3>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle style={{ width: '14px', height: '14px', color: '#059669' }} />
              <span style={{ fontSize: '12px', color: '#374151' }}>
                Controls: <strong>{stats?.totalControls || 0}</strong>
              </span>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FileEdit style={{ width: '14px', height: '14px', color: '#4F46E5' }} />
              <span style={{ fontSize: '12px', color: '#374151' }}>
                Templates: <strong>{stats?.totalTemplates || 0}</strong>
              </span>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Clock style={{ width: '14px', height: '14px', color: '#6B7280' }} />
              <span style={{ fontSize: '12px', color: '#374151' }}>
                Last updated: <strong>Today</strong>
              </span>
            </div>
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;