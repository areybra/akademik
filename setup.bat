@echo off
setlocal
cd /d "%~dp0"
echo === SISTEM AKADEMIK SEKOLAH - AUTOMATIC SETUP ===

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan. Install Node.js 18 atau lebih baru dari https://nodejs.org lalu jalankan ulang.
    if /I not "%CI%"=="1" pause
    exit /b 1
)

echo [1/5] Membuat file environment...
if not exist backend\.env (
    copy backend\.env.example backend\.env >nul
    echo      backend\.env dibuat. Ubah JWT_SECRET sebelum dipakai di produksi.
)
if not exist frontend\.env (
    copy frontend\.env.example frontend\.env >nul
)

echo [2/5] Memasang dependensi backend...
cd backend
call npm install
if errorlevel 1 (
    echo [ERROR] npm install backend gagal. Pastikan Python dan C++ build tools tersedia untuk better-sqlite3.
    if /I not "%CI%"=="1" pause
    exit /b 1
)

echo [3/5] Mengisi data demo...
node scripts/seedDemo.js
if errorlevel 1 (
    echo [ERROR] Seed gagal. Periksa pesan di atas lalu jalankan ulang setup.
    if /I not "%CI%"=="1" pause
    exit /b 1
)
cd ..

echo [4/5] Memasang dependensi frontend...
cd frontend
call npm install
if errorlevel 1 (
    echo [ERROR] npm install frontend gagal.
    if /I not "%CI%"=="1" pause
    exit /b 1
)
cd ..

echo [5/5] Setup selesai.
echo.
echo JALANKAN APLIKASI DI DUA TERMINAL:
echo 1. Backend:  npm run dev:backend   (http://localhost:3000)
echo 2. Frontend: npm run dev:frontend  (http://localhost:5173)
echo.
echo Akun admin: admin@example.com / Password123
echo.
echo Untuk mengganti data demo: cd backend ^&^& npm run seed:reset
if /I not "%CI%"=="1" pause
endlocal
