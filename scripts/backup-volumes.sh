#!/bin/bash

# Backup Docker volumes

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "💾 Creating backup directory..."
mkdir -p "$BACKUP_DIR"

echo "📦 Backing up ML models..."
docker run --rm \
  -v iso27001-policy-generator_ml-models:/data \
  -v "$(pwd)/$BACKUP_DIR":/backup \
  alpine tar czf "/backup/ml-models-$TIMESTAMP.tar.gz" -C /data .

echo "📦 Backing up ML data..."
docker run --rm \
  -v iso27001-policy-generator_ml-data:/data \
  -v "$(pwd)/$BACKUP_DIR":/backup \
  alpine tar czf "/backup/ml-data-$TIMESTAMP.tar.gz" -C /data .

echo "📦 Backing up MongoDB..."
docker exec iso27001-mongo mongodump --archive --gzip > "$BACKUP_DIR/mongo-$TIMESTAMP.gz"

echo "✅ Backup complete!"
echo "📁 Backup files:"
ls -lh "$BACKUP_DIR/"*"$TIMESTAMP"*

echo ""
echo "🔄 To restore:"
echo "   ./scripts/restore-backup.sh $TIMESTAMP"
