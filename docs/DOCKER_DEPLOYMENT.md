# Docker Deployment Guide

## Overview

This guide covers deploying the ISO 27001 Policy Generator using Docker and Docker Compose. The application consists of four services:

1. **MongoDB** - Database for persistent storage
2. **ML Engine** - Flask-based ML recommendation service
3. **Backend Server** - Node.js/Express API server
4. **Frontend Client** - React application

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 1.29+
- 4GB RAM minimum
- 10GB disk space

## Quick Start

### Production Deployment

```bash
# Build and start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Development Deployment

```bash
# Use development compose file with hot reload
docker-compose -f docker-compose.dev.yml up -d

# View logs for specific service
docker-compose -f docker-compose.dev.yml logs -f ml-engine

# Restart specific service
docker-compose -f docker-compose.dev.yml restart server
```

## Service Details

### 1. MongoDB (`mongo`)

**Image:** `mongo:5.0`  
**Port:** `27017`  
**Volume:** `mongo-data`

**Configuration:**
- Persistent data storage in Docker volume
- Health checks enabled
- Database name: `iso27001`

**Access:**
```bash
# Connect to MongoDB shell
docker exec -it iso27001-mongo mongosh iso27001

# Backup database
docker exec iso27001-mongo mongodump --out /data/backup

# Restore database
docker exec iso27001-mongo mongorestore /data/backup
```

### 2. ML Engine (`ml-engine`)

**Base Image:** `python:3.11-slim`  
**Port:** `8000`  
**Volumes:**
- `ml-models:/app/models` - Trained ML models
- `ml-data:/app/data` - Training data

**Build Process:**
1. Installs Python dependencies from `requirements.txt`
2. Trains ML model on build (via `train_and_save.py`)
3. Starts Flask server on port 8000

**Environment Variables:**
```env
PORT=8000
FLASK_ENV=production
FLASK_DEBUG=False
MODEL_PATH=models/
```

**Health Check:**
- Endpoint: `GET http://localhost:8000/health`
- Interval: 30 seconds
- Timeout: 10 seconds

**Endpoints:**
- `GET /health` - Health check
- `POST /predict` - Get recommendations
- `POST /retrain` - Retrain model

### 3. Backend Server (`server`)

**Base Image:** `node:18` (assumed)  
**Port:** `5000`  
**Dependencies:**
- MongoDB connection
- ML Engine connection

**Environment Variables:**
```env
MONGODB_URI=mongodb://mongo:27017/iso27001
ML_SERVICE_URL=http://ml-engine:8000
NODE_ENV=production
PORT=5000
```

**Health Check:**
- Endpoint: `GET http://localhost:5000/api/health`
- Interval: 30 seconds

### 4. Frontend Client (`client`)

**Base Image:** `node:18` (assumed)  
**Port:** `3000`  
**Environment Variables:**
```env
REACT_APP_API_URL=http://localhost:5000
```

## Docker Commands

### Building Services

```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build ml-engine

# Build without cache
docker-compose build --no-cache

# Pull latest images
docker-compose pull
```

### Starting Services

```bash
# Start all services in detached mode
docker-compose up -d

# Start specific service
docker-compose up -d ml-engine

# Start with build
docker-compose up -d --build

# Start in foreground (see logs)
docker-compose up
```

### Stopping Services

```bash
# Stop all services
docker-compose stop

# Stop specific service
docker-compose stop ml-engine

# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes
docker-compose down -v
```

### Service Management

```bash
# Restart service
docker-compose restart ml-engine

# View service status
docker-compose ps

# View service logs
docker-compose logs ml-engine

# Follow logs
docker-compose logs -f ml-engine

# View last 100 lines
docker-compose logs --tail=100 ml-engine
```

### Executing Commands

```bash
# Execute command in running container
docker-compose exec ml-engine python train_and_save.py

# Open shell in container
docker-compose exec ml-engine /bin/bash
docker-compose exec server /bin/sh

# Run one-off command
docker-compose run --rm ml-engine python --version
```

## ML Engine Specific Operations

### Retrain Model

```bash
# Method 1: API endpoint
curl -X POST http://localhost:8000/retrain

# Method 2: Execute in container
docker-compose exec ml-engine python train_and_save.py

# Method 3: Rebuild container
docker-compose up -d --build ml-engine
```

### Update Training Data

```bash
# Copy new training data into container
docker cp ./new_training_data.csv iso27001-ml-engine:/app/data/

# Retrain with new data
docker-compose exec ml-engine python train_and_save.py
```

### Extract Trained Models

```bash
# Copy models from container to host
docker cp iso27001-ml-engine:/app/models ./ml-engine/models

# Or use volume mount
docker-compose exec ml-engine tar -czf /tmp/models.tar.gz models/
docker cp iso27001-ml-engine:/tmp/models.tar.gz ./
```

## Volume Management

### List Volumes

```bash
docker volume ls | grep iso27001
```

### Inspect Volume

```bash
docker volume inspect iso27001-policy-generator_ml-models
```

### Backup Volumes

```bash
# Backup ML models
docker run --rm \
  -v iso27001-policy-generator_ml-models:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/ml-models-backup.tar.gz -C /data .

# Backup MongoDB
docker exec iso27001-mongo mongodump --archive --gzip > mongo-backup.gz
```

### Restore Volumes

```bash
# Restore ML models
docker run --rm \
  -v iso27001-policy-generator_ml-models:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/ml-models-backup.tar.gz -C /data

# Restore MongoDB
docker exec -i iso27001-mongo mongorestore --archive --gzip < mongo-backup.gz
```

## Network Configuration

All services communicate via the `iso27001-network` bridge network.

**Internal URLs:**
- MongoDB: `mongodb://mongo:27017/iso27001`
- ML Engine: `http://ml-engine:8000`
- Backend: `http://server:5000`

**External Access:**
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- ML Engine: `http://localhost:8000`
- MongoDB: `localhost:27017`

## Troubleshooting

### ML Engine Issues

**Problem:** Model training fails during build

```bash
# Check build logs
docker-compose build ml-engine

# Build without training (comment out RUN train_and_save.py)
# Then train after container starts
docker-compose exec ml-engine python train_and_save.py
```

**Problem:** ML service unhealthy

```bash
# Check health status
docker inspect iso27001-ml-engine --format='{{.State.Health.Status}}'

# View health check logs
docker inspect iso27001-ml-engine --format='{{range .State.Health.Log}}{{.Output}}{{end}}'

# Check ML engine logs
docker-compose logs ml-engine
```

**Problem:** Import errors

```bash
# Verify packages installed
docker-compose exec ml-engine pip list

# Reinstall requirements
docker-compose exec ml-engine pip install -r requirements.txt
```

### Backend Connection Issues

**Problem:** Cannot connect to ML engine

```bash
# Test connectivity
docker-compose exec server curl http://ml-engine:8000/health

# Check if ML engine is running
docker-compose ps ml-engine

# Check network
docker network inspect iso27001-policy-generator_iso27001-network
```

**Problem:** Cannot connect to MongoDB

```bash
# Test MongoDB connection
docker-compose exec server curl mongodb://mongo:27017

# Check MongoDB logs
docker-compose logs mongo
```

### Performance Issues

**Problem:** ML predictions are slow

```bash
# Check resource usage
docker stats iso27001-ml-engine

# Increase memory limit
docker-compose up -d --scale ml-engine=2

# Or in docker-compose.yml:
# services:
#   ml-engine:
#     deploy:
#       resources:
#         limits:
#           memory: 2G
#         reservations:
#           memory: 1G
```

### Port Conflicts

**Problem:** Port already in use

```bash
# Find process using port
netstat -ano | findstr :8000

# Change port in docker-compose.yml
ports:
  - "8001:8000"  # Map host 8001 to container 8000
```

## Production Deployment

### Environment Variables

Create `.env` files for each service:

**ml-engine/.env:**
```env
PORT=8000
FLASK_ENV=production
FLASK_DEBUG=False
LOG_LEVEL=INFO
```

**server/.env:**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://mongo:27017/iso27001
ML_SERVICE_URL=http://ml-engine:8000
JWT_SECRET=your-secret-key
```

### Security Hardening

1. **Use secrets for sensitive data:**
```yaml
services:
  server:
    secrets:
      - jwt_secret
secrets:
  jwt_secret:
    file: ./secrets/jwt_secret.txt
```

2. **Run as non-root user:**
```dockerfile
# In Dockerfile
RUN useradd -m -u 1000 appuser
USER appuser
```

3. **Enable SSL/TLS:**
```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certs:/etc/nginx/certs
```

### Scaling

```bash
# Scale ML engine to 3 instances
docker-compose up -d --scale ml-engine=3

# Add load balancer in docker-compose.yml
nginx:
  image: nginx:alpine
  ports:
    - "80:80"
  volumes:
    - ./nginx.conf:/etc/nginx/nginx.conf
  depends_on:
    - ml-engine
```

### Monitoring

```bash
# Add Prometheus + Grafana
docker-compose -f docker-compose.yml -f docker-compose.monitoring.yml up -d

# View metrics
open http://localhost:9090  # Prometheus
open http://localhost:3001  # Grafana
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Deploy

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build images
        run: docker-compose build
      
      - name: Run tests
        run: docker-compose run --rm server npm test
      
      - name: Push to registry
        run: |
          docker tag ml-engine registry.example.com/ml-engine:latest
          docker push registry.example.com/ml-engine:latest
```

## Maintenance

### Regular Tasks

```bash
# Update images
docker-compose pull
docker-compose up -d

# Clean up unused resources
docker system prune -a

# View disk usage
docker system df

# Backup volumes (weekly)
./scripts/backup-volumes.sh

# Update ML model (monthly)
docker-compose exec ml-engine python train_and_save.py
```

### Log Rotation

Add to docker-compose.yml:
```yaml
services:
  ml-engine:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [ML Integration Guide](./ML_INTEGRATION.md)
- [API Documentation](./API.md)

## Support

For issues related to:
- **Docker setup**: Check logs with `docker-compose logs`
- **ML predictions**: Test endpoint with `curl http://localhost:8000/health`
- **Database**: Check MongoDB with `docker exec -it iso27001-mongo mongosh`
