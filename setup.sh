#!/bin/bash
set -e
cd "$(dirname "$0")"
echo "=== SISTEM AKADEMIK SEKOLAH - AUTOMATIC SETUP ==="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js tidak ditemukan. Install Node.js 18 atau lebih baru dari https://nodejs.org lalu jalankan ulang."
  exit 1
fi

echo "[1/5] Membuat file environment..."
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "     backend/.env dibuat. Ubah JWT_SECRET sebelum dipakai di produksi."
fi
[ -f frontend/.env ] || cp frontend/.env.example frontend/.env

echo "[2/5] Memasang dependensi backend..."
(
  cd backend
  npm install
)

echo "[3/5] Mengisi data demo..."
(
  cd backend
  node scripts/seedDemo.js
)

echo "[4/5] Memasang dependensi frontend..."
(
  cd frontend
  npm install
)

echo "[5/5] Setup selesai."
echo ""
echo "JALANKAN APLIKASI DI DUA TERMINAL:"
echo "1. Backend:  npm run dev:backend   (http://localhost:3000)"
echo "2. Frontend: npm run dev:frontend  (http://localhost:5173)"
echo ""
echo "Akun admin: admin@example.com / Password123"
echo ""
echo "Untuk mengganti data demo: cd backend && npm run seed:reset"
