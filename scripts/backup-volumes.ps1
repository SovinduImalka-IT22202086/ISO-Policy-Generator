# PowerShell script to backup Docker volumes

$BackupDir = ".\backups"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

Write-Host "💾 Creating backup directory..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

Write-Host "📦 Backing up ML models..." -ForegroundColor Yellow
docker run --rm `
  -v iso27001-policy-generator_ml-models:/data `
  -v "${PWD}\${BackupDir}:/backup" `
  alpine tar czf "/backup/ml-models-${Timestamp}.tar.gz" -C /data .

Write-Host "📦 Backing up ML data..." -ForegroundColor Yellow
docker run --rm `
  -v iso27001-policy-generator_ml-data:/data `
  -v "${PWD}\${BackupDir}:/backup" `
  alpine tar czf "/backup/ml-data-${Timestamp}.tar.gz" -C /data .

Write-Host "📦 Backing up MongoDB..." -ForegroundColor Yellow
docker exec iso27001-mongo mongodump --archive --gzip | Set-Content -Path "${BackupDir}\mongo-${Timestamp}.gz" -Encoding Byte

Write-Host "✅ Backup complete!" -ForegroundColor Green
Write-Host "📁 Backup files:"
Get-ChildItem -Path $BackupDir -Filter "*${Timestamp}*" | Format-Table Name, Length, LastWriteTime

Write-Host ""
Write-Host "🔄 To restore:" -ForegroundColor Cyan
Write-Host "   .\scripts\restore-backup.ps1 $Timestamp"
