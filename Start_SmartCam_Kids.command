#!/bin/zsh
cd "$(dirname "$0")"

echo "=========================================="
echo "  🧮🔤 SmartCam Kids — Launcher Mac"
echo "=========================================="

# Cek apakah server sudah aktif di port 8000
if lsof -i :8000 >/dev/null 2>&1; then
  echo "✅ Server sudah aktif di http://127.0.0.1:8000"
  open "http://127.0.0.1:8000"
  exit 0
fi

echo "🚀 Menyalakan server lokal..."
source .venv/bin/activate

# Buka browser otomatis setelah 2 detik
(sleep 2 && open "http://127.0.0.1:8000") &

echo "💡 Tutup jendela ini atau tekan Ctrl + C untuk mematikan server."
uvicorn backend.main:app --host 127.0.0.1 --port 8000
