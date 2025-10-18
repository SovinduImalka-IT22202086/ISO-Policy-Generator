import { CheckCircle2, Clock, AlertCircle, XCircle, Info, FileText, User, Settings } from 'lucide-react';

const RecentActivity = ({ activities, items, loading = false, maxItems = 5 }) => {
  const defaultActivities = items || activities || [
    { 
      action: 'Account created', 
      time: '2 hours ago', 
      status: 'success',
      icon: CheckCircle2,
      details: 'Welcome to ISO 27001 Policy Generator'
    },
    { 
      action: 'Profile setup pending', 
      time: 'Just now', 
      status: 'pending',
      icon: Clock,
      details: 'Complete your organization profile'
    },
    { 
      action: 'Assessment not started', 
      time: 'Pending', 
      status: 'warning',
      icon: AlertCircle,
      details: 'Take the security assessment to get recommendations'
    },
    { 
      action: 'Email verified', 
      time: '2 hours ago', 
      status: 'success',
      icon: CheckCircle2,
      details: 'Your email has been verified successfully'
    }
  ];

  const getStatusStyle = (status) => {
    const styles = {
      success: {
        bg: '#D1FAE5',
        color: '#10B981',
        text: '#065F46'
      },
      pending: {
        bg: '#DBEAFE',
        color: '#3B82F6',
        text: '#1E40AF'
      },
      warning: {
        bg: '#FEF3C7',
        color: '#F59E0B',
        text: '#92400E'
      },
      error: {
        bg: '#FEE2E2',
        color: '#EF4444',
        text: '#991B1B'
      },
      info: {
        bg: '#E0E7FF',
        color: '#6366F1',
        text: '#3730A3'
      }
    };
    return styles[status] || styles.info;
  };

  const displayActivities = (defaultActivities || []).slice(0, maxItems);

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '0.75rem',
      border: '1px solid #E5E7EB',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ 
          fontSize: '1.25rem', 
          fontWeight: '600', 
          color: '#111827',
          margin: 0
        }}>
          Recent Activity
        </h2>
        <button
          style={{
            fontSize: '0.75rem',
            color: '#3B82F6',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '500',
            textDecoration: 'underline'
          }}
        >
          View All
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {displayActivities.map((activity, index) => {
          const Icon = activity.icon || CheckCircle2;
          const statusStyle = getStatusStyle(activity.status);
          
          return (
            <div 
              key={index} 
              style={{ 
                display: 'flex', 
                gap: '1rem',
                padding: '1rem',
                borderRadius: '0.5rem',
                backgroundColor: '#F9FAFB',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
            >
              {/* Icon */}
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '50%',
                backgroundColor: statusStyle.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Icon size={18} color={statusStyle.color} />
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'start',
                  marginBottom: '0.25rem'
                }}>
                  <p style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: '600',
                    color: '#111827', 
                    margin: 0
                  }}>
                    {activity.action}
                  </p>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    color: '#9CA3AF',
                    whiteSpace: 'nowrap',
                    marginLeft: '0.5rem'
                  }}>
                    {activity.time}
                  </span>
                </div>
                
                {activity.details && (
                  <p style={{ 
                    fontSize: '0.75rem', 
                    color: '#6B7280',
                    margin: '0.25rem 0 0 0',
                    lineHeight: '1.4'
                  }}>
                    {activity.details}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {displayActivities.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem 1rem',
          color: '#9CA3AF'
        }}>
          <Clock size={48} color="#D1D5DB" style={{ margin: '0 auto 1rem' }} />
          <p style={{ fontSize: '0.875rem', margin: 0 }}>
            No recent activity to display
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;