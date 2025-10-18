import { CheckCircle2, FileText, Clock, TrendingUp, Shield, AlertCircle } from 'lucide-react';

const StatusTiles = ({ stats }) => {
  const defaultStats = stats || [
    { 
      label: 'Profile Completion', 
      value: '65%', 
      icon: CheckCircle2, 
      color: '#10B981', 
      bg: '#D1FAE5',
      trend: '+15%',
      trendUp: true
    },
    { 
      label: 'Policies Generated', 
      value: '0', 
      icon: FileText, 
      color: '#3B82F6', 
      bg: '#DBEAFE',
      description: 'Ready to generate'
    },
    { 
      label: 'Pending Actions', 
      value: '3', 
      icon: Clock, 
      color: '#F59E0B', 
      bg: '#FEF3C7',
      items: ['Complete profile', 'Take assessment', 'Review recommendations']
    },
    { 
      label: 'Compliance Score', 
      value: 'N/A', 
      icon: TrendingUp, 
      color: '#8B5CF6', 
      bg: '#EDE9FE',
      description: 'Complete assessment to see score'
    }
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
      marginBottom: '2rem'
    }}>
      {defaultStats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div 
            key={index} 
            style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              marginBottom: '1rem'
            }}>
              <div style={{ flex: 1 }}>
                <p style={{ 
                  color: '#6B7280', 
                  fontSize: '0.875rem', 
                  margin: '0 0 0.5rem 0',
                  fontWeight: '500'
                }}>
                  {stat.label}
                </p>
                <p style={{ 
                  fontSize: '2rem', 
                  fontWeight: '700', 
                  color: '#111827', 
                  margin: 0,
                  lineHeight: '1'
                }}>
                  {stat.value}
                </p>
                
                {/* Trend indicator */}
                {stat.trend && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    marginTop: '0.5rem'
                  }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: stat.trendUp ? '#10B981' : '#EF4444'
                    }}>
                      {stat.trend}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                      from last week
                    </span>
                  </div>
                )}

                {/* Description */}
                {stat.description && (
                  <p style={{
                    fontSize: '0.75rem',
                    color: '#9CA3AF',
                    marginTop: '0.5rem',
                    margin: '0.5rem 0 0 0'
                  }}>
                    {stat.description}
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
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Icon style={{ width: '1.5rem', height: '1.5rem', color: stat.color }} />
              </div>
            </div>

            {/* Pending items list */}
            {stat.items && stat.items.length > 0 && (
              <div style={{
                marginTop: '1rem',
                paddingTop: '1rem',
                borderTop: '1px solid #E5E7EB'
              }}>
                <p style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: '600', 
                  color: '#374151', 
                  marginBottom: '0.5rem',
                  margin: '0 0 0.5rem 0'
                }}>
                  Action items:
                </p>
                <ul style={{ 
                  margin: 0, 
                  paddingLeft: '1.25rem',
                  fontSize: '0.75rem',
                  color: '#6B7280'
                }}>
                  {stat.items.slice(0, 3).map((item, i) => (
                    <li key={i} style={{ marginBottom: '0.25rem' }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StatusTiles;