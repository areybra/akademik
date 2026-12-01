<div align="center">

# Sistem Akademik SMK

Manajemen akademik sekolah dalam satu aplikasi: data siswa, jadwal, sesi mengajar, nilai, absensi, ekstrakurikuler, dan tagihan. Setiap peran hanya melihat dan mengubah data yang menjadi wewenangnya.

<img alt="Node.js 18+" src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white" />
<img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white" />
<img alt="SQLite 3" src="https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite&logoColor=white" />
<img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white" />
<img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
<img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" />
<img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
<br/>
<img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" />
<img alt="Akses berbasis peran" src="https://img.shields.io/badge/Akses-berbasis_peran-0F766E?style=flat-square" />
<img alt="Status" src="https://img.shields.io/badge/Status-aktif-2563EB?style=flat-square" />

</div>

## Ringkasan

| Lapisan | Teknologi |
|---|---|
| Backend | Express 5, better-sqlite3, JWT |
| Frontend | Vue 3, TypeScript, Vite, Tailwind CSS, Pinia |
| Basis data | SQLite, skema dan migrasi otomatis di `backend/database.js` |
| Otorisasi | Role diperiksa di backend, data dipangkas sesuai cakupan di `backend/scope.js` |

## Fitur

| Modul | Isi |
|---|---|
| Dashboard | Tampilan berbeda untuk admin, supervisor, TU, guru, dan orang tua |
| Data induk | Siswa, kelas, guru, mata pelajaran, jadwal, dan akun pengguna |
| Mengajar | Guru membuka sesi per jam, mengisi absensi dan nilai, lalu mengirim |
| Nilai dan absensi | Input per mapel, presensi harian, rekap, dan ekspor CSV |
| Ekstrakurikuler | Data ekskul dan prestasi siswa |
| Tagihan | SPP, status pembayaran, unggah bukti bayar oleh orang tua |
| Relasi | Orang tua ke anak, guru ke mapel dan kelas |

Ekspor CSV tersedia di halaman data. Hak ekspor mengikuti peran pada halaman tersebut dan dipisah dari hak tulis, jadi ada peran yang boleh mengekspor tanpa boleh mengubah data.

## Peran dan akses

| Peran | Nilai role | Cakupan |
|---|---|---|
| Administrator | `admin` | Akses penuh, membuka kunci sesi mengajar |
| Supervisor | `supervisor` | Pantau akademik, ekspor, tulis nilai dan ekskul, atur penugasan guru |
| Kepala Tata Usaha | `kepala_tu` | Administrasi, keuangan, data induk |
| Staf Tata Usaha | `staff_tu` | Administrasi, keuangan, data induk |
| Guru | `guru` | Role lama, mengajar mapel yang diampu |
| Guru Mapel | `guru_mapel` | Mengajar, nilai dan absensi mapel serta kelas yang diampu |
| Wali Kelas | `wali_kelas` | Mengajar, nilai dan absensi kelas walinya, lihat tagihan |
| Orang Tua | `orang_tua` | Laporan dan tagihan anaknya |

Satu akun bisa punya beberapa role. Izin dan cakupan datanya digabung, misalnya `guru_mapel` + `wali_kelas`.

Aturan yang berlaku di semua role:

- Data siswa, nilai, dan absensi selalu dipangkas ke cakupan peran, bukan hanya disembunyikan di UI.
- `guru` dan `guru_mapel` tidak bisa membuka tagihan (`GET /api/bills` mengembalikan `403`).
- `wali_kelas` hanya melihat tagihan siswanya.
- Rekap absensi harian ditulis admin, TU, dan wali kelas untuk kelasnya. Guru menulis absensi lewat sesi mengajar.

### Menu per peran

| Peran | Menu sidebar |
|---|---|
| `admin` | Semua menu, termasuk Pengaturan dan Manajemen Akun |
| `supervisor` | Dashboard, Siswa, Kelas, Guru, Jadwal, Mengajar, Absensi, Nilai, Ekskul, Prestasi, Tagihan |
| `kepala_tu`, `staff_tu` | Dashboard, Siswa, Kelas, Guru, Jadwal, Absensi, Nilai, Tagihan |
| `guru`, `guru_mapel` | Dashboard, Jadwal, Mengajar, Ekskul, Prestasi |
| `wali_kelas` | Dashboard, Siswa, Kelas, Jadwal, Mengajar, Ekskul, Prestasi, Tagihan |
| `orang_tua` | Dashboard, Jadwal, Laporan Absensi, Laporan Nilai, Ekskul, Prestasi, Tagihan, Profil |

## Akun demo

Dibuat oleh `npm run seed` dan aman dijalankan berulang. Password peka huruf besar dan kecil.

| Peran | Email | Password | Catatan |
|---|---|---|---|
| Administrator | `admin@example.com` | `Password123` | Akses penuh |
| Supervisor | `kepsek@smk.id` | `Password123` | Akun supervisor pertama |
| Supervisor | `waka@smk.id` | `Password123` | Akun supervisor kedua, izin sama |
| Kepala TU | `kepalatu@smk.id` | `Password123` | Administrasi dan keuangan |
| Staf TU | `stafftu@smk.id` | `Password123` | Administrasi dan keuangan |
| Guru Mapel | `guru1@smk.id` | `Password123` | Bahasa Indonesia, X RPL 1, XI RPL 1, XII TKJ 1 |
| Wali Kelas | `wali1@smk.id` | `Password123` | X RPL 1, juga guru Matematika |
| Guru | `guru@smk.id` | `guru123` | Role lama, Informatika dan Pemrograman Web |
| Orang Tua | `ortu@smk.id` | `ortu123` | Anak: `std-001` dan `std-002` |

Uji login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"wali1@smk.id","password":"Password123"}'
```

Akun siswa tidak ada lagi. Data di tabel `students` tetap utuh dan diakses lewat orang tua atau wali kelas.

## Menjalankan

Prasyarat: Node.js 18 atau lebih baru.

```bash
# 1. Instal dependensi dari root
npm run install:all

# 2. Terminal pertama: backend
cd backend
cp .env.example .env      # isi JWT_SECRET
npm run seed              # data demo
npm run dev               # http://localhost:3000
```

```bash
# 3. Terminal kedua: frontend
cd frontend
npm run dev               # http://localhost:5173
```

Backend menolak start bila `JWT_SECRET` kosong. Vite mem-proxy `/api` ke port 3000, jadi tidak perlu mengatur CORS saat pengembangan.

Alternatif: `setup.bat` untuk Windows, `setup.sh` untuk Linux dan macOS.

## Alur sesi mengajar

1. Guru membuka sesi hanya pada jam pelajaran tersebut, tidak bisa lebih awal.
2. Guru mengisi absensi dan nilai, lalu menekan Kirim.
3. Setelah dikirim, sesi terkunci dan hanya bisa dibaca.
4. Admin bisa membuka kunci lewat `POST /api/teaching/sessions/:id/unlock`.
5. Sesi yang melewati jam selesai ditutup otomatis dan ditandai bila belum diisi.

## Struktur proyek

```text
akademik/
├─ backend/
│  ├─ server.js              # Entry point Express
│  ├─ database.js            # Skema SQLite dan migrasi idempoten
│  ├─ scope.js               # Cakupan data per peran
│  ├─ middleware/            # authenticateToken dan authorizeRoles
│  ├─ lib/                   # Notifikasi dan kapabilitas guru
│  ├─ routes/                # auth, students, teachers, schedules, teaching,
│  │                         # grades, attendances, billings, ekskul, prestasi,
│  │                         # relations, users, portal, dashboard
│  ├─ scripts/               # seed demo, seed test, seed notifikasi
│  ├─ smoke-run.cjs          # Smoke test API, menjalankan server sendiri
│  ├─ smoke-roles.mjs        # Matriks izin, 37 pemeriksaan
│  └─ stress-test.js         # Uji beban
├─ frontend/
│  ├─ src/
│  │  ├─ router/             # Rute dan guard per peran
│  │  ├─ stores/             # Pinia: auth, data, toast, confirm, tema
│  │  ├─ services/api.js     # Axios dan interceptor JWT
│  │  ├─ components/         # Layout dan komponen UI
│  │  └─ features/           # Halaman per modul
│  └─ vite.config.ts         # Proxy /api ke port 3000
├─ setup.bat
├─ setup.sh
└─ package.json              # Skrip dev tingkat root
```

## Skrip

| Lokasi | Perintah | Fungsi |
|---|---|---|
| root | `npm run install:all` | Instal dependensi backend dan frontend |
| root | `npm run dev:backend` | Jalankan backend dengan nodemon |
| root | `npm run dev:frontend` | Jalankan frontend Vite |
| backend | `npm run seed` | Isi data demo |
| backend | `npm run seed:test` | Isi data untuk pengujian |
| backend | `npm run seed:notif` | Isi contoh notifikasi |
| backend | `npm run seed:admin` | Buat akun admin saja |
| frontend | `npm run build` | Type check (`vue-tsc`) lalu build produksi |
| frontend | `npm run check:roots` | Pastikan setiap halaman punya satu root |
| frontend | `npm run check:contrast` | Periksa kontras warna |

## Pengujian

```bash
cd backend

# Matriks izin, butuh server berjalan di :3000 dan data demo
npm run seed
node smoke-roles.mjs

# Smoke test API, menjalankan server sendiri
node smoke-run.cjs

# Uji beban, butuh server berjalan
node stress-test.js 80 25

cd ../frontend
npm run build
```

`smoke-roles.mjs` memeriksa 37 hal: login semua role, izin baca dan tulis, pembatasan data per role, serta isolasi data orang tua.

## Catatan

- Tidak di-commit: `.env`, file database dan upload, hasil build, log, serta artefak agen dan audit lokal (lihat `.gitignore`).
- Data demo berisi 12 siswa, 5 guru, dan 72 jadwal Senin sampai Sabtu.
- Role `siswa`, `kepala_sekolah`, dan `waka` sudah tidak dipakai. Akun siswa lama dihapus, sedangkan `kepala_sekolah` dan `waka` digabung menjadi `supervisor`.

---

<div align="center">
  <sub>Sistem Akademik SMK</sub>
</div>
