# ML Engine Docker Setup

This directory contains the Machine Learning recommendation engine for the ISO 27001 Policy Generator.

## Quick Start

### Using Docker Compose (Recommended)

From the project root:

```bash
# Start all services including ML engine
docker-compose up -d

# Or start only ML engine
docker-compose up -d ml-engine

# View logs
docker-compose logs -f ml-engine
```

### Building Standalone

```bash
# Build the image
docker build -t iso27001-ml-engine .

# Run the container
docker run -d \
  --name ml-engine \
  -p 8000:8000 \
  -v ml-models:/app/models \
  -v ml-data:/app/data \
  iso27001-ml-engine

# Check health
curl http://localhost:8000/health
```

## Dockerfile Details

### Build Stages

1. **Base Image**: Python 3.11-slim
2. **Dependencies**: Install system packages (gcc, g++) for compiling Python packages
3. **Python Packages**: Install from requirements.txt
4. **Application Code**: Copy source files
5. **Model Training**: Train ML model during build
6. **Runtime**: Start Flask server

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8000` | Flask server port |
| `FLASK_ENV` | `production` | Flask environment |
| `FLASK_DEBUG` | `False` | Enable debug mode |
| `MODEL_PATH` | `models/` | Path to model files |

### Volumes

- `/app/models` - Trained ML models (*.pkl files)
- `/app/data` - Training data (*.csv files)

### Health Check

The container includes a health check that runs every 30 seconds:
- Command: `curl http://localhost:8000/health`
- Timeout: 10 seconds
- Retries: 3 times
- Start period: 40 seconds (allows time for model training)

## Development

### Local Development Without Docker

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Train model
python train_and_save.py

# Start server
python predict.py
```

### Development with Docker

Use hot reload for development:

```bash
# From project root
docker-compose -f docker-compose.dev.yml up -d ml-engine

# Code changes will be reflected automatically
# Models are persisted in named volumes
```

## Operations

### Retrain Model

#### Method 1: API Endpoint
```bash
curl -X POST http://localhost:8000/retrain
```

#### Method 2: Execute in Container
```bash
docker-compose exec ml-engine python train_and_save.py
```

#### Method 3: Rebuild Container
```bash
docker-compose up -d --build ml-engine
```

### Update Training Data

```bash
# Copy new data to container
docker cp ./new_training_data.csv iso27001-ml-engine:/app/data/

# Retrain
docker-compose exec ml-engine python train_and_save.py
```

### Extract Models

```bash
# Copy models from container to host
docker cp iso27001-ml-engine:/app/models ./ml-engine/models
```

### View Logs

```bash
# All logs
docker-compose logs ml-engine

# Follow logs
docker-compose logs -f ml-engine

# Last 100 lines
docker-compose logs --tail=100 ml-engine
```

### Execute Commands

```bash
# Open shell
docker-compose exec ml-engine /bin/bash

# Run Python script
docker-compose exec ml-engine python train_and_save.py

# Check Python version
docker-compose exec ml-engine python --version

# List installed packages
docker-compose exec ml-engine pip list
```

## API Endpoints

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "healthy"
}
```

### POST /predict
Get policy recommendations.

**Request:**
```json
{
  "industry": "healthcare",
  "size": "51-200",
  "data_types": ["PII", "PHI"],
  "mfa": "Yes",
  "encryption": "Partial"
}
```

**Response:**
```json
{
  "recommendations": [
    {
      "policy": "A.5.1_Information_Security_Policy",
      "confidence": 0.94
    }
  ],
  "count": 1
}
```

### POST /retrain
Retrain the ML model.

**Response:**
```json
{
  "message": "Model retrained successfully",
  "scores": {
    "train_score": 0.98,
    "test_score": 0.85
  }
}
```

## Troubleshooting

### Container Won't Start

**Check logs:**
```bash
docker-compose logs ml-engine
```

**Common issues:**
- Port 8000 already in use
- Missing model files (should be created during build)
- Insufficient memory

### Model Training Fails

**Skip training during build:**

Comment out in Dockerfile:
```dockerfile
# RUN python train_and_save.py
```

Then train after container starts:
```bash
docker-compose exec ml-engine python train_and_save.py
```

### Import Errors

**Reinstall dependencies:**
```bash
docker-compose exec ml-engine pip install -r requirements.txt
```

**Rebuild image:**
```bash
docker-compose build --no-cache ml-engine
```

### Slow Predictions

**Check resource usage:**
```bash
docker stats iso27001-ml-engine
```

**Increase memory limit** in docker-compose.yml:
```yaml
services:
  ml-engine:
    deploy:
      resources:
        limits:
          memory: 2G
```

### Health Check Failing

**Check health status:**
```bash
docker inspect iso27001-ml-engine --format='{{.State.Health.Status}}'
```

**View health check logs:**
```bash
docker inspect iso27001-ml-engine --format='{{range .State.Health.Log}}{{.Output}}{{end}}'
```

**Test endpoint manually:**
```bash
docker-compose exec ml-engine curl http://localhost:8000/health
```

## Performance Optimization

### Multi-Stage Build

For smaller image size:

```dockerfile
# Builder stage
FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# Runtime stage
FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
CMD ["python", "predict.py"]
```

### Caching Strategies

1. **Copy requirements first** - Already implemented
2. **Use .dockerignore** - Already implemented
3. **Pre-trained models** - Mount as volume instead of training on build

### Resource Limits

Add to docker-compose.yml:

```yaml
services:
  ml-engine:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

## Production Deployment

### Security Checklist

- [ ] Remove `FLASK_DEBUG=True`
- [ ] Set `FLASK_ENV=production`
- [ ] Run as non-root user
- [ ] Use secrets for sensitive data
- [ ] Enable TLS/SSL
- [ ] Implement rate limiting
- [ ] Add authentication

### Scaling

```bash
# Scale to 3 instances
docker-compose up -d --scale ml-engine=3

# Add load balancer
# See docker-compose.yml for nginx configuration
```

### Monitoring

Add health metrics:

```python
# In predict.py
from prometheus_flask_exporter import PrometheusMetrics

app = Flask(__name__)
metrics = PrometherosMetrics(app)
```

## File Structure

```
ml-engine/
├── Dockerfile              # Container definition
├── .dockerignore          # Files to exclude from image
├── .env.example           # Environment template
├── requirements.txt       # Python dependencies
├── predict.py            # Flask API server
├── train_and_save.py     # Model training script
├── train_model.py        # Model class definition
├── training_data.py      # Training data generator
├── models/               # Trained models (volume)
│   ├── model.pkl
│   ├── scaler.pkl
│   └── mlb.pkl
└── data/                 # Training data (volume)
    └── training_data.csv
```

## Related Documentation

- [DOCKER_DEPLOYMENT.md](../docs/DOCKER_DEPLOYMENT.md) - Full Docker deployment guide
- [ML_INTEGRATION.md](../docs/ML_INTEGRATION.md) - Backend ML integration
- [CLIENT_ML_INTEGRATION.md](../docs/CLIENT_ML_INTEGRATION.md) - Frontend integration

## Support

For issues:
1. Check logs: `docker-compose logs ml-engine`
2. Verify health: `curl http://localhost:8000/health`
3. Test prediction: `curl -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d '{...}'`
