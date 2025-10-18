import React, { useState } from 'react';
import { Shield, User, LogOut, Menu, X, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ currentPage, onNavigate }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  const { user: currentUser, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', current: currentPage === 'dashboard' },
    { name: 'Organization', href: '/organization', current: currentPage === 'organization' },
    { name: 'Assessment', href: '/assessment', current: currentPage === 'assessment' },
    { name: 'Recommendations', href: '/recommendations', current: currentPage === 'recommendations' },
    { name: 'Policy Builder', href: '/policy-builder', current: currentPage === 'policy-builder' },
    { name: 'Downloads', href: '/downloads', current: currentPage === 'downloads' },
  ];

  const handleNavigation = (href) => {
    onNavigate(href);
    setShowMobileMenu(false);
  };

  const handleLogout = () => {
    logout();
    // return to login page
    onNavigate('/auth/login');
  };

  return (
    <header style={{
      backgroundColor: '#FFFFFF',
      borderBottom: '1px solid #E5E7EB',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px'
        }}>
          {/* Logo and Brand */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              style={{
                display: 'none',
                padding: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
              className="mobile-menu-button"
            >
              {showMobileMenu ? 
                <X style={{ width: '20px', height: '20px', color: '#374151' }} /> :
                <Menu style={{ width: '20px', height: '20px', color: '#374151' }} />
              }
            </button>

            <div 
              onClick={() => handleNavigation('/dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                backgroundColor: '#4F46E5',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Shield style={{ width: '18px', height: '18px', color: '#FFFFFF' }} />
              </div>
              <div>
                <div style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: '#111827'
                }}>
                  ISO 27001 Generator
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280'
                }}>
                  Compliance Made Simple
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }} className="desktop-nav">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  backgroundColor: item.current ? '#EEF2FF' : 'transparent',
                  color: item.current ? '#4F46E5' : '#6B7280',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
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
                {item.name}
              </button>
            ))}
          </nav>

          {/* User Menu */}
          <div style={{
            position: 'relative'
          }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#D1D5DB';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#E5E7EB';
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                backgroundColor: '#4F46E5',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <User style={{ width: '16px', height: '16px', color: '#FFFFFF' }} />
              </div>
              <div style={{
                textAlign: 'left'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#111827'
                }}>
                  {currentUser?.email || 'User'}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280'
                }}>
                  {currentUser?.role ? String(currentUser.role).charAt(0).toUpperCase() + String(currentUser.role).slice(1) : 'User'}
                </div>
              </div>
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                minWidth: '200px',
                zIndex: 1000
              }}>
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #F3F4F6'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#111827'
                  }}>
                    {currentUser?.email}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6B7280'
                  }}>
                    {currentUser?.tenantId ? `Tenant: ${currentUser.tenantId}` : 'Demo Account'}
                  </div>
                </div>

                <button
                  onClick={() => handleNavigation('/settings')}
                  style={{
                    width: '100%',
                    padding: '8px 16px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    textAlign: 'left',
                    fontSize: '14px',
                    color: '#374151',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#F9FAFB';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  <Settings style={{ width: '16px', height: '16px' }} />
                  Settings
                </button>

                <button
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    padding: '8px 16px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    textAlign: 'left',
                    fontSize: '14px',
                    color: '#DC2626',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#FEF2F2';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  <LogOut style={{ width: '16px', height: '16px' }} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {showMobileMenu && (
          <div style={{
            display: 'none',
            padding: '16px 0',
            borderTop: '1px solid #E5E7EB'
          }} className="mobile-nav">
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              {navigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  style={{
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: item.current ? '#EEF2FF' : 'transparent',
                    color: item.current ? '#4F46E5' : '#374151',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '500',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-button {
            display: block !important;
          }
          .mobile-nav {
            display: block !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;