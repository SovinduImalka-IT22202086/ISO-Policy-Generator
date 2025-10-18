# ML Integration Guide

## Overview
The ISO 27001 Policy Generator now integrates a Machine Learning recommendation engine with the existing rule-based system to provide more accurate and context-aware policy recommendations.

## Architecture

### Components
1. **ML Engine** (`ml-engine/`)
   - Flask service running on port 8000
   - Uses scikit-learn for policy recommendations
   - Trained on synthetic ISO 27001 assessment data

2. **Backend Integration** (`server/src/controllers/recommendationController.js`)
   - Calls ML service via HTTP
   - Combines ML predictions with rule-based recommendations
   - Falls back to rule-based only if ML service unavailable

3. **Hybrid Recommendation System**
   - ML-based: Data-driven predictions from trained model
   - Rule-based: Deterministic rules for specific scenarios
   - Hybrid: Combines both approaches with score boosting

## How It Works

### 1. Training the Model

```bash
cd ml-engine
python train_and_save.py
```

This will:
- Generate 2000 synthetic training samples
- Train a Random Forest classifier
- Save the model to `models/` directory

### 2. Starting the ML Service

```bash
cd ml-engine
python predict.py
```

The service will:
- Load the trained model
- Start Flask server on port 8000
- Expose `/predict` endpoint for recommendations

### 3. Making Recommendations

When a user submits an assessment:

```javascript
POST /v1/recommendations/run
{
  "org_id": "org_123",
  "org_profile": {
    "industry": "healthcare",
    "sizeBand": "51-200"
  },
  "assessment": {
    "dataTypes": ["PII", "PHI"],
    "mfa": "Yes",
    "encryption": "Partial",
    "logs": "Yes"
  }
}
```

**Backend Process:**

1. **Parallel Execution**: Both ML and rule-based systems run simultaneously
   ```javascript
   const [mlRecs, ruleRecs] = await Promise.all([
     getMLRecommendations(org_profile, assessment),
     generateRuleBased(org_profile, assessment)
   ]);
   ```

2. **ML Service Call**: POST to `http://localhost:8000/predict`
   - Maps assessment data to ML input format
   - Timeout: 5 seconds
   - Falls back gracefully if unavailable

3. **Combining Results**:
   - Rule-based recommendations get base scores
   - ML recommendations are added or boost existing ones
   - Hybrid recommendations (agreed by both) get score boost of 20%
   - Final list sorted by confidence score

### Example Response

```json
{
  "success": true,
  "data": {
    "id": "rec_1728123456789",
    "org_id": "org_123",
    "recommendations": [
      {
        "control_id": "A.5.1.1",
        "control": "Information Security Policy",
        "score": 0.95,
        "priority": "high",
        "source": "hybrid"
      },
      {
        "control_id": "A.8.2.1",
        "control": "Information Classification",
        "score": 0.87,
        "priority": "high",
        "source": "ml-based"
      }
    ],
    "createdAt": "2025-10-05T12:00:00.000Z"
  }
}
```

## Configuration

### Environment Variables

**Server** (`server/.env`):
```env
ML_SERVICE_URL=http://localhost:8000
```

**ML Engine** (`ml-engine/.env`):
```env
PORT=8000
```

## ML Input Mapping

The controller maps assessment data to ML service input:

| Assessment Field | ML Input Field | Type | Default |
|-----------------|----------------|------|---------|
| `orgProfile.industry` | `industry` | string | 'software' |
| `orgProfile.sizeBand` | `size` | string | '11-50' |
| `assessment.dataTypes` | `data_types` | array | ['PII'] |
| `assessment.mfa` | `mfa` | string | 'No' |
| `assessment.encryption` | `encryption` | string | 'No' |
| `assessment.logs` | `logs` | string | 'No' |
| `assessment.vulnerability_scans` | `vulnerability_scans` | string | 'No' |
| `assessment.cloud_stack` | `cloud_stack` | boolean | false |
| `assessment.on_prem` | `on_prem` | boolean | true |
| `assessment.regulations` | `regulations` | array | [] |
| `assessment.data_transfer` | `data_transfer` | boolean | false |
| `assessment.third_party_vendors` | `third_party_vendors` | boolean | false |

## Score Calculation

### Priority Assignment
- **High**: score > 0.8
- **Medium**: 0.5 < score ≤ 0.8
- **Low**: score ≤ 0.5

### Hybrid Boosting
When both ML and rule-based systems recommend the same control:
```javascript
boostedScore = ((mlScore + ruleScore) / 2) * 1.2
```

## Fallback Behavior

If ML service is unavailable:
1. Request times out after 5 seconds
2. Warning logged to console
3. Returns empty array for ML recommendations
4. System continues with rule-based recommendations only
5. No user-facing errors

## Monitoring

### Health Checks

**ML Service**:
```bash
curl http://localhost:8000/health
# Response: {"status": "healthy"}
```

**Check Recommendation Source**:
Look at the `source` field in recommendations:
- `rule-based`: Only rule-based system
- `ml-based`: Only ML system
- `hybrid`: Both systems agree

## Retraining the Model

To retrain with new data:

```bash
POST http://localhost:8000/retrain
```

This will:
1. Generate fresh training data (2000 samples)
2. Train new model
3. Save to `models/` directory
4. Hot-reload the model in memory

## Development Workflow

### Full Stack Setup

1. **Install Dependencies**:
   ```bash
   # Server
   cd server
   npm install
   
   # ML Engine
   cd ../ml-engine
   pip install -r requirements.txt
   ```

2. **Train Initial Model**:
   ```bash
   cd ml-engine
   python train_and_save.py
   ```

3. **Start Services**:
   ```bash
   # Terminal 1: ML Engine
   cd ml-engine
   python predict.py
   
   # Terminal 2: Backend Server
   cd server
   npm run dev
   ```

4. **Test Integration**:
   ```bash
   curl -X POST http://localhost:5000/v1/recommendations/run \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{
       "org_profile": {"industry": "healthcare", "sizeBand": "51-200"},
       "assessment": {"dataTypes": ["PII", "PHI"], "mfa": "Yes"}
     }'
   ```

## Troubleshooting

### ML Service Not Responding
- Check if Flask is running: `curl http://localhost:8000/health`
- Check Python environment: `python --version` (should be 3.13.2)
- Check dependencies: `pip list | grep -E "pandas|scikit-learn|flask"`
- Check port availability: `netstat -ano | findstr :8000`

### Model Not Found Error
- Run `python train_and_save.py` to generate model files
- Check `ml-engine/models/` directory contains `model.pkl`, `scaler.pkl`, `mlb.pkl`

### Import Errors in ML Engine
- Ensure virtual environment is activated
- Reinstall packages: `pip install -r requirements.txt`
- Check Python path: `python -c "import sys; print(sys.executable)"`

### Low ML Confidence Scores
- Model may need retraining with more diverse data
- Check input data format matches training data structure
- Consider adjusting model hyperparameters in `train_model.py`

## Future Enhancements

1. **Production Training Data**: Replace synthetic data with real assessment results
2. **Model Versioning**: Track model versions and performance metrics
3. **A/B Testing**: Compare ML vs rule-based recommendation effectiveness
4. **Feedback Loop**: Use user acceptance/rejection to retrain model
5. **Ensemble Models**: Combine multiple ML algorithms for better accuracy
6. **Real-time Updates**: Stream new assessments to continuously improve model

## API Reference

### POST /predict
Predicts policy recommendations based on organization profile and assessment.

**Request**:
```json
{
  "industry": "healthcare",
  "size": "51-200",
  "data_types": ["PII", "PHI"],
  "mfa": "Yes",
  "encryption": "Partial",
  "logs": "Yes",
  "vulnerability_scans": "No",
  "cloud_stack": false,
  "on_prem": true,
  "regulations": ["HIPAA"],
  "data_transfer": false,
  "third_party_vendors": true
}
```

**Response**:
```json
{
  "recommendations": [
    {
      "policy": "A.5.1_Information_Security_Policy",
      "confidence": 0.94
    },
    {
      "policy": "A.8.3_Information_Backup",
      "confidence": 0.87
    }
  ],
  "count": 2
}
```

### POST /retrain
Retrains the model with fresh training data.

**Response**:
```json
{
  "message": "Model retrained successfully",
  "scores": {
    "train_score": 0.98,
    "test_score": 0.85
  }
}
```
