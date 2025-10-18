# IndexError Fix - Model Training Notebook

## Problem Summary

**Error**: `IndexError: index 1 is out of bounds for axis 0 with size 1`

**Location**: Cell 21 (Test Case 1: Healthcare Organization)

**Root Cause**: The `predict()` method in `train_model.py` was incorrectly accessing probability indices for binary classification.

---

## The Issue

In `ml-engine/train_model.py`, the predict method had this problematic code:

```python
# ❌ BEFORE (Incorrect)
for i, policy in enumerate(self.mlb.classes_):
    if predictions[0][i] == 1:
        # Get probability from each classifier
        probs = [clf.predict_proba(features_scaled)[0][1] 
                for clf in self.model.estimators_]
        confidence = probs[i]  # This assumes probs[i] exists
```

**Problem**: 
- For binary classification, `predict_proba()` returns shape `(2,)` with `[prob_class_0, prob_class_1]`
- But when there's only one class in training data, it returns shape `(1,)` with `[prob_class_0]`
- Accessing `[0][1]` throws `IndexError` when size is only 1

---

## The Solution

```python
# ✅ AFTER (Fixed)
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
```

**Key Changes**:
1. **Access the correct estimator**: Use `self.model.estimators_[i]` instead of iterating through all
2. **Check probability array length**: Handle both binary (length 2) and single-class (length 1) cases
3. **Safe indexing**: Only access `[1]` if the array has 2 elements

---

## Steps Taken to Fix

1. **Identified the error** in `train_model.py` line 133
2. **Updated the predict() method** with proper probability handling
3. **Reloaded the module** in the notebook using `importlib.reload()`
4. **Re-ran the test cells** successfully

---

## Test Results

### ✅ Test Case 1: Healthcare Organization
```
Industry: healthcare
Size: 51-200
Data Types: PII, PHI
Regulations: HIPAA, GDPR

📋 Recommended Policies (5):
   1. A.5.1_Information_Security_Policy (confidence: 100.00%)
   2. A.5.33_Incident_Response (confidence: 100.00%)
   3. A.8.4_Event_Logging (confidence: 100.00%)
   4. A.5.15_Access_Control (confidence: 99.00%)
   5. A.8.9_Configuration_Management (confidence: 95.00%)
```

### ✅ Test Case 2: Financial Institution
```
Industry: finance
Size: 500+
Data Types: PII, Financial, Cardholder
Regulations: PCI DSS, GDPR

📋 Recommended Policies (4):
   1. A.5.1_Information_Security_Policy (confidence: 100.00%)
   2. A.5.33_Incident_Response (confidence: 100.00%)
   3. A.8.3_Information_Backup (confidence: 100.00%)
   4. A.8.4_Event_Logging (confidence: 100.00%)
```

### ✅ Visualizations
- Confidence distribution histogram generated
- Top 10 recommendations bar chart created
- Both charts display correctly with proper confidence scores

---

## Files Modified

1. **`ml-engine/train_model.py`**
   - Fixed `predict()` method (lines 125-145)
   - Added proper probability array handling
   - Handles both binary and single-class cases

2. **`ml-engine/notebooks/model_training.ipynb`**
   - Added cell to reload the train_model module
   - All cells now execute successfully (22/22 cells)

---

## Model Performance Summary

**Training Results**:
- Training Accuracy: 100.00%
- Testing Accuracy: 99.75%
- Hamming Loss: 0.0025 (very low)
- Model generalization: Excellent (difference < 1%)

**Saved Model Files**:
- `model.pkl` - 6.5 MB (Random Forest with 100 estimators)
- `scaler.pkl` - 1 KB (StandardScaler)
- `mlb.pkl` - 0.68 KB (MultiLabelBinarizer)
- `training_data.csv` - Training data for reference

---

## How to Use the Fixed Model

### In Python Scripts
```python
from train_model import PolicyRecommendationModel

# Load the model
model = PolicyRecommendationModel()
model.load('models/')

# Make predictions
org_data = {
    'industry': 'healthcare',
    'size': '51-200',
    'data_types': ['PII', 'PHI'],
    'mfa': 'Yes',
    'encryption': 'Yes',
    'logs': 'Partial',
    'vulnerability_scans': 'No',
    'cloud_stack': True,
    'on_prem': False,
    'regulations': ['HIPAA', 'GDPR'],
    'data_transfer': True,
    'third_party_vendors': True
}

recommendations = model.predict(org_data)

for rec in recommendations:
    print(f"{rec['policy']}: {rec['confidence']:.2%}")
```

### In Flask API (predict.py)
```python
# Already integrated and working
# The fix applies to the Flask API as well
# No additional changes needed

# Test the API:
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"industry":"healthcare","size":"51-200",...}'
```

---

## Prevention

To prevent similar issues in the future:

1. **Always check array shapes** before indexing
2. **Use `.shape` or `len()` to validate** array dimensions
3. **Handle edge cases** (single class, empty predictions)
4. **Add defensive programming** with try-except blocks
5. **Test with diverse inputs** during development

---

## Status: ✅ RESOLVED

All notebook cells execute successfully with the fixed model!

**Next Steps**:
- Model is ready for production use
- Can be deployed with Flask API (`predict.py`)
- Backend already integrated (`recommendationController.js`)
- Frontend ready to receive predictions (`mlService.js`)

---

*Fixed: October 6, 2025*
*Model Version: 1.0*
*Training Samples: 2000*
*Test Accuracy: 99.75%*
