param(
  [ValidateSet('lan', 'localhost')]
  [string]$Mode = 'lan'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root 'backend'
$mobileDir = Join-Path $root 'mobile'
$aiDir = Join-Path $root 'ai-engine'

$children = @()

try {
  $port5000InUse = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
  if ($port5000InUse) {
    Write-Host 'Backend already listening on port 5000 — reusing running instance.' -ForegroundColor Yellow
  } else {
    Write-Host 'Starting AI Guardian Backend (port 5000)...' -ForegroundColor Cyan
    $backendProc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm run dev' -WorkingDirectory $backendDir -PassThru -WindowStyle Minimized
    $children += $backendProc
  }

  $venvPython = Join-Path $aiDir '.venv\Scripts\python.exe'
  $pythonCmd = if (Test-Path $venvPython) { $venvPython } elseif (Get-Command python -ErrorAction SilentlyContinue) { 'python' } else { $null }

  $port8000InUse = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
  if ($port8000InUse) {
    Write-Host 'AI Engine already listening on port 8000 — reusing running instance.' -ForegroundColor Yellow
  } elseif ($pythonCmd) {
    Write-Host 'Starting AI Guardian AI Engine (port 8000)...' -ForegroundColor Cyan
    $aiProc = Start-Process -FilePath $pythonCmd -ArgumentList '-m', 'uvicorn', 'app.main:app', '--host', '0.0.0.0', '--port', '8000' -WorkingDirectory $aiDir -PassThru -WindowStyle Minimized
    $children += $aiProc
  } else {
    Write-Host 'Python not found - skipping ai-engine (backend fallback will be used).' -ForegroundColor Yellow
  }

  if ($Mode -eq 'localhost' -and (Get-Command adb -ErrorAction SilentlyContinue)) {
    Write-Host 'Setting up adb reverse for ports 8081 and 5000...' -ForegroundColor Cyan
    adb reverse tcp:8081 tcp:8081 | Out-Null
    adb reverse tcp:5000 tcp:5000 | Out-Null
  }

  Write-Host "Starting Expo Go ($Mode mode)..." -ForegroundColor Green
  Push-Location $mobileDir
  npx expo start --go "--$Mode" --clear
}
finally {
  if ((Get-Location).Path -ne $root) {
    Pop-Location
  }
  foreach ($proc in $children) {
    if ($proc -and -not $proc.HasExited) {
      & taskkill /T /F /PID $proc.Id 2>$null | Out-Null
    }
  }
}
