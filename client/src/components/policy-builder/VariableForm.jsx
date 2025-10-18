import { useState } from 'react';
import { Building2, User, Mail, Shield, Clock, Database, Lock, RefreshCw, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const VariableForm = ({ variables, onChange, onSave, onReset }) => {
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  const sections = [
    {
      title: 'Organization Details',
      icon: Building2,
      fields: [
        {
          key: 'OrgName',
          label: 'Organization Name',
          type: 'text',
          placeholder: 'Acme Corporation Ltd.',
          required: true,
          icon: Building2
        },
        {
          key: 'DPO',
          label: 'Data Protection Officer',
          type: 'text',
          placeholder: 'John Doe',
          required: true,
          icon: User
        },
        {
          key: 'DPOEmail',
          label: 'DPO Email',
          type: 'email',
          placeholder: 'dpo@company.com',
          required: true,
          icon: Mail
        },
        {
          key: 'SecurityOfficer',
          label: 'Security Officer',
          type: 'text',
          placeholder: 'Jane Smith',
          required: false,
          icon: Shield
        }
      ]
    },
    {
      title: 'Backup & Recovery',
      icon: Database,
      fields: [
        {
          key: 'BackupFrequency',
          label: 'Backup Frequency',
          type: 'select',
          options: ['hourly', 'daily', 'weekly', 'monthly'],
          required: false,
          icon: Clock
        },
        {
          key: 'RTOHours',
          label: 'Recovery Time Objective (hours)',
          type: 'number',
          placeholder: '8',
          min: 1,
          max: 72,
          required: false,
          icon: Clock
        },
        {
          key: 'RPOHours',
          label: 'Recovery Point Objective (hours)',
          type: 'number',
          placeholder: '4',
          min: 1,
          max: 48,
          required: false,
          icon: Clock
        },
        {
          key: 'BackupRetention',
          label: 'Backup Retention (days)',
          type: 'number',
          placeholder: '30',
          min: 7,
          max: 365,
          required: false,
          icon: Database
        }
      ]
    },
    {
      title: 'Security Controls',
      icon: Lock,
      fields: [
        {
          key: 'DataClassification',
          label: 'Data Classification',
          type: 'select',
          options: ['public', 'internal', 'confidential', 'restricted'],
          required: false,
          icon: Lock
        },
        {
          key: 'EncryptionStandard',
          label: 'Encryption Standard',
          type: 'select',
          options: ['AES-128', 'AES-256', 'RSA-2048', 'RSA-4096'],
          required: false,
          icon: Lock
        },
        {
          key: 'IncidentResponseTime',
          label: 'Incident Response Time (hours)',
          type: 'number',
          placeholder: '4',
          min: 1,
          max: 24,
          required: false,
          icon: Clock
        },
        {
          key: 'ReviewFrequency',
          label: 'Review Frequency',
          type: 'select',
          options: ['monthly', 'quarterly', 'semi-annually', 'annually'],
          required: false,
          icon: Clock
        }
      ]
    }
  ];

  const validateField = (key, value) => {
    const field = sections.flatMap(s => s.fields).find(f => f.key === key);
    if (!field) return '';

    if (field.required && !value) {
      return `${field.label} is required`;
    }

    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Invalid email format';
      }
    }

    if (field.type === 'number' && value) {
      const num = parseInt(value);
      if (field.min && num < field.min) {
        return `Minimum value is ${field.min}`;
      }
      if (field.max && num > field.max) {
        return `Maximum value is ${field.max}`;
      }
    }

    return '';
  };

  const handleChange = (key, value) => {
    onChange(key, value);
    setTouched({ ...touched, [key]: true });
    const error = validateField(key, value);
    setErrors({ ...errors, [key]: error });
  };

  const handleBlur = (key) => {
    setTouched({ ...touched, [key]: true });
    const error = validateField(key, variables[key]);
    setErrors({ ...errors, [key]: error });
  };

  const handleSave = () => {
    const newErrors = {};
    sections.forEach(section => {
      section.fields.forEach(field => {
        const error = validateField(field.key, variables[field.key]);
        if (error) newErrors[field.key] = error;
      });
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      toast.success('Variables saved successfully!');
      if (onSave) onSave(variables);
    } else {
      toast.error('Please fix validation errors');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    paddingLeft: '2.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    outline: 'none',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    fontWeight: '500',
    marginBottom: '0.5rem',
    fontSize: '0.875rem',
    color: '#374151'
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '1rem',
      border: '1px solid #E5E7EB',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>
          Policy Variables
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: 0 }}>
          Customize your policy documents with organization-specific information
        </p>
      </div>

      {sections.map((section, sectionIndex) => {
        const SectionIcon = section.icon;
        return (
          <div
            key={sectionIndex}
            style={{
              marginBottom: '2rem',
              paddingBottom: '2rem',
              borderBottom: sectionIndex < sections.length - 1 ? '1px solid #E5E7EB' : 'none'
            }}
          >
            <h3 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <SectionIcon size={18} color="#3B82F6" />
              {section.title}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {section.fields.map(field => {
                const FieldIcon = field.icon;
                const hasError = touched[field.key] && errors[field.key];

                return (
                  <div key={field.key}>
                    <label style={labelStyle}>
                      {field.label}
                      {field.required && <span style={{ color: '#EF4444', marginLeft: '0.25rem' }}>*</span>}
                    </label>

                    <div style={{ position: 'relative' }}>
                      {field.icon && (
                        <FieldIcon
                          size={18}
                          color="#9CA3AF"
                          style={{
                            position: 'absolute',
                            left: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            pointerEvents: 'none'
                          }}
                        />
                      )}

                      {field.type === 'select' ? (
                        <select
                          value={variables[field.key] || ''}
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          onBlur={() => handleBlur(field.key)}
                          style={{
                            ...inputStyle,
                            borderColor: hasError ? '#EF4444' : '#D1D5DB'
                          }}
                        >
                          {field.options.map(option => (
                            <option key={option} value={option}>
                              {option.charAt(0).toUpperCase() + option.slice(1)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          value={variables[field.key] || ''}
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          min={field.min}
                          max={field.max}
                          style={{
                            ...inputStyle,
                            paddingLeft: field.icon ? '2.5rem' : '0.75rem',
                            borderColor: hasError ? '#EF4444' : '#D1D5DB'
                          }}
                          onFocus={(e) => {
                            if (!hasError) e.target.style.borderColor = '#3B82F6';
                          }}
                          onBlur={(e) => {
                            handleBlur(field.key);
                            if (!hasError) e.target.style.borderColor = '#D1D5DB';
                          }}
                        />
                      )}
                    </div>

                    {hasError && (
                      <p style={{
                        fontSize: '0.75rem',
                        color: '#EF4444',
                        marginTop: '0.25rem',
                        margin: '0.25rem 0 0 0'
                      }}>
                        {errors[field.key]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem' }}>
        <button
          onClick={onReset}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: 'white',
            color: '#6B7280',
            border: '1px solid #D1D5DB',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#F9FAFB'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
        >
          <RefreshCw size={16} />
          Reset
        </button>
        <button
          onClick={handleSave}
          style={{
            flex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: '#3B82F6',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#2563EB'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#3B82F6'}
        >
          <Save size={16} />
          Save Variables
        </button>
      </div>
    </div>
  );
};

export default VariableForm;