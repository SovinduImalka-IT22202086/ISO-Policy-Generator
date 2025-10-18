import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MultiLabelBinarizer, StandardScaler
from sklearn.multioutput import MultiOutputClassifier
from sklearn.ensemble import RandomForestClassifier
import joblib
import json

class PolicyRecommendationModel:
    def __init__(self):
        self.mlb = MultiLabelBinarizer()
        self.scaler = StandardScaler()
        self.model = None
        
    def prepare_features(self, df):
        """Convert raw data to ML features"""
        features = []
        
        for _, row in df.iterrows():
            feature_dict = {
                # Industry encoding (one-hot)
                'industry_healthcare': 1 if row['industry'] == 'healthcare' else 0,
                'industry_finance': 1 if row['industry'] == 'finance' else 0,
                'industry_software': 1 if row['industry'] == 'software' else 0,
                
                # Company size (ordinal)
                'size_score': self._encode_size(row['size']),
                
                # Data types (multi-hot)
                'has_pii': 1 if 'PII' in row['data_types'] else 0,
                'has_phi': 1 if 'PHI' in row['data_types'] else 0,
                'has_financial': 1 if 'Financial' in row['data_types'] else 0,
                'has_cardholder': 1 if 'Cardholder' in row['data_types'] else 0,
                
                # Cloud/Infrastructure
                'uses_cloud': 1 if row['cloud_stack'] else 0,
                'on_prem': 1 if row['on_prem'] else 0,
                
                # Security posture
                'has_mfa': 1 if row['mfa'] == 'Yes' else 0,
                'has_encryption': 1 if row['encryption'] == 'Yes' else 0.5 if row['encryption'] == 'Partial' else 0,
                'has_logs': 1 if row['logs'] == 'Yes' else 0.5 if row['logs'] == 'Partial' else 0,
                'has_vuln_scans': 1 if row['vulnerability_scans'] == 'Yes' else 0.5 if row['vulnerability_scans'] == 'Partial' else 0,
                
                # Regulations (multi-hot)
                'needs_gdpr': 1 if 'GDPR' in row['regulations'] else 0,
                'needs_hipaa': 1 if 'HIPAA' in row['regulations'] else 0,
                'needs_pci_dss': 1 if 'PCI DSS' in row['regulations'] else 0,
                
                # Risk factors
                'data_transfer': 1 if row['data_transfer'] else 0,
                'third_party': 1 if row['third_party_vendors'] else 0,
            }
            
            features.append(list(feature_dict.values()))
        
        return np.array(features)
    
    def _encode_size(self, size):
        """Convert company size to numeric score"""
        size_map = {
            '1-10': 1,
            '11-50': 2,
            '51-200': 3,
            '201-500': 4,
            '500+': 5
        }
        return size_map.get(size, 0)
    
    def prepare_labels(self, df):
        """Convert policy recommendations to multi-label format"""
        policies = []
        for _, row in df.iterrows():
            policies.append(row['recommended_policies'])
        
        # Multi-label binarization
        return self.mlb.fit_transform(policies)
    
    def train(self, df):
        """Train the recommendation model"""
        print("Preparing features...")
        X = self.prepare_features(df)
        y = self.prepare_labels(df)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        print("Training model...")
        base_classifier = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        
        self.model = MultiOutputClassifier(base_classifier)
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        print(f"Train Score: {train_score:.4f}")
        print(f"Test Score: {test_score:.4f}")
        
        return {
            'train_score': train_score,
            'test_score': test_score
        }
    
    def predict(self, input_data):
        """Predict policy recommendations"""
        features = self.prepare_features(pd.DataFrame([input_data]))
        features_scaled = self.scaler.transform(features)
        
        # Get predictions
        predictions = self.model.predict(features_scaled)
        
        # Convert to policy names with confidence scores
        recommended_policies = []
        for i, policy in enumerate(self.mlb.classes_):
            if predictions[0][i] == 1:
                # Get probability from the i-th classifier
                clf = self.model.estimators_[i]
                proba = clf.predict_proba(features_scaled)[0]
                
                # Handle both binary and multi-class cases
                # For binary: shape is (2,) with [prob_class_0, prob_class_1]
                # For single class: shape is (1,) with [prob_class_0]
                if len(proba) > 1:
                    confidence = proba[1]  # Probability of positive class
                else:
                    confidence = proba[0]  # Single class probability
                
                recommended_policies.append({
                    'policy': policy,
                    'confidence': float(confidence)
                })
        
        return sorted(recommended_policies, key=lambda x: x['confidence'], reverse=True)
    
    def save(self, path='models/'):
        """Save model and preprocessors"""
        joblib.dump(self.model, f'{path}model.pkl')
        joblib.dump(self.scaler, f'{path}scaler.pkl')
        joblib.dump(self.mlb, f'{path}mlb.pkl')
        print(f"Model saved to {path}")
    
    def load(self, path='models/'):
        """Load model and preprocessors"""
        self.model = joblib.load(f'{path}model.pkl')
        self.scaler = joblib.load(f'{path}scaler.pkl')
        self.mlb = joblib.load(f'{path}mlb.pkl')
        print(f"Model loaded from {path}")