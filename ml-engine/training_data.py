import pandas as pd
import random

def generate_training_data(num_samples=1000):
    """Generate synthetic training data for policy recommendations"""
    
    policies = [
        'A.5.1_Information_Security_Policy',
        'A.5.15_Access_Control',
        'A.5.33_Incident_Response',
        'A.8.3_Information_Backup',
        'A.8.4_Event_Logging',
        'A.8.9_Configuration_Management',
        'A.5.9_Asset_Inventory',
        'A.5.10_Acceptable_Use',
        'A.8.1_User_Endpoint_Devices',
        'A.8.23_Web_Filtering'
    ]
    
    industries = ['healthcare', 'finance', 'software', 'education', 'manufacturing']
    sizes = ['1-10', '11-50', '51-200', '201-500', '500+']
    
    data = []
    
    for _ in range(num_samples):
        industry = random.choice(industries)
        size = random.choice(sizes)
        
        data_types = []
        if industry == 'healthcare':
            data_types = ['PII', 'PHI']
        elif industry == 'finance':
            data_types = ['PII', 'Financial', 'Cardholder']
        else:
            data_types = random.sample(['PII', 'Financial', 'IP'], k=random.randint(1, 2))
        
        mfa = random.choice(['Yes', 'No', 'Planned'])
        encryption = random.choice(['Yes', 'No', 'Partial'])
        logs = random.choice(['Yes', 'No', 'Partial'])
        vuln_scans = random.choice(['Yes', 'No', 'Partial'])
        
        regulations = []
        if industry == 'healthcare':
            regulations.append('HIPAA')
        if industry == 'finance':
            regulations.append('PCI DSS')
        if random.random() > 0.5:
            regulations.append('GDPR')
        regulations.append('ISO 27001')
        
        recommended = ['A.5.1_Information_Security_Policy']
        
        if 'PHI' in data_types or 'HIPAA' in regulations:
            recommended.extend(['A.5.15_Access_Control', 'A.8.4_Event_Logging'])
        
        if 'Cardholder' in data_types or 'PCI DSS' in regulations:
            recommended.extend(['A.8.3_Information_Backup', 'A.8.4_Event_Logging'])
        
        if mfa == 'No':
            recommended.append('A.5.15_Access_Control')
        
        if encryption != 'Yes':
            recommended.append('A.8.3_Information_Backup')
        
        if logs != 'Yes':
            recommended.append('A.8.4_Event_Logging')
        
        if vuln_scans != 'Yes':
            recommended.append('A.8.9_Configuration_Management')
        
        recommended.append('A.5.33_Incident_Response')
        recommended = list(set(recommended))
        
        data.append({
            'industry': industry,
            'size': size,
            'data_types': data_types,
            'cloud_stack': random.choice([True, False]),
            'on_prem': random.choice([True, False]),
            'mfa': mfa,
            'encryption': encryption,
            'logs': logs,
            'vulnerability_scans': vuln_scans,
            'regulations': regulations,
            'data_transfer': random.choice([True, False]),
            'third_party_vendors': random.choice([True, False]),
            'recommended_policies': recommended
        })
    
    return pd.DataFrame(data)