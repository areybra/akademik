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

## Contoh tampilan

Cuplikan beberapa halaman utama dengan data demo. Tidak semua halaman setiap peran ditampilkan.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/login.png" alt="Halaman login"><br><sub><b>Login</b> — masuk dengan akun demo atau email sekolah.</sub></td>
    <td width="50%"><img src="docs/screenshots/dashboard-admin.png" alt="Dashboard admin"><br><sub><b>Dashboard admin</b> — ringkasan 400 siswa, 95 guru, kehadiran, dan tunggakan.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/siswa-admin.png" alt="Manajemen siswa"><br><sub><b>Data siswa</b> — 400 siswa di 18 rombel, dengan filter dan ekspor.</sub></td>
    <td width="50%"><img src="docs/screenshots/jadwal-admin.png" alt="Jadwal pelajaran"><br><sub><b>Jadwal</b> — Jumat libur, Sabtu dan Minggu mulai pukul 10:00.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/mengajar-guru.png" alt="Halaman mengajar guru"><br><sub><b>Mengajar (guru)</b> — sesi per tanggal, status terkirim, dan mapel yang diampu.</sub></td>
    <td width="50%"><img src="docs/screenshots/tagihan-ortu.png" alt="Tagihan orang tua"><br><sub><b>Tagihan (orang tua)</b> — sisa tagihan, riwayat, dan unggah bukti bayar.</sub></td>
  </tr>
</table>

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

## Data demo

`npm run seed` mengisi sekolah contoh yang konsisten untuk semua modul:

| Data | Jumlah |
|---|---|
| Rombel | 18 (X, XI, XII × RPL, TKJ, MM, APHPi, TPTL, DPB) |
| Siswa | 400 (22–23 per kelas) |
| Guru | 95, masing-masing punya 1–4 penugasan |
| Penugasan guru | 234 (13 mapel per kelas) |
| Jadwal | 684 baris (38 per kelas) |
| Nilai | 2.400 (6 mapel umum per siswa) |
| Tagihan | 2.400 (6 bulan SPP per siswa) |

Jam sekolah: Senin–Kamis `08:00 - 13:45` (7 jam pelajaran), Sabtu dan Minggu `10:00 - 13:45` (5 jam pelajaran), Jumat libur tanpa jadwal. Jadwal Sabtu dan Minggu sengaja mulai pukul 10:00.

Seed aman dijalankan berulang: baris yang sudah ada tidak diubah. Untuk mengganti data lama, pakai `npm run seed:reset`; perintah ini membuat backup di `backend/backups/` sebelum mengosongkan tabel.

## Menjalankan

Prasyarat: Node.js 18 atau lebih baru. `better-sqlite3` butuh Python dan C++ build tools bila paket biner belum tersedia untuk sistem Anda.

### Windows

1. Clone repositori lalu masuk ke foldernya.
2. Jalankan `npm run install:all` sekali untuk memasang dependensi backend dan frontend.
3. Salin `backend\.env.example` menjadi `backend\.env`, lalu isi `JWT_SECRET` dengan nilai acak yang kuat (minimal 16 karakter).
4. Salin `frontend\.env.example` menjadi `frontend\.env`.
5. Jalankan `cd backend` lalu `npm run seed` untuk mengisi data demo.
6. Terminal pertama: `npm run dev:backend` dari root, buka `http://localhost:3000`.
7. Terminal kedua: `npm run dev:frontend` dari root, buka `http://localhost:5173`.

### Linux dan macOS

1. Clone repositori lalu masuk ke foldernya.
2. Jalankan `npm run install:all`.
3. `cp backend/.env.example backend/.env`, lalu isi `JWT_SECRET` dengan nilai acak yang kuat.
4. `cp frontend/.env.example frontend/.env`.
5. `cd backend && npm run seed`, lalu kembali ke root.
6. Terminal pertama: `npm run dev:backend`.
7. Terminal kedua: `npm run dev:frontend`.

Backend menolak start bila `JWT_SECRET` kosong. Vite mem-proxy `/api` ke port 3000, jadi tidak perlu mengatur CORS saat pengembangan.

Alternatif otomatis: `setup.bat` untuk Windows, `setup.sh` untuk Linux dan macOS. Keduanya membuat file `.env`, memasang dependensi, dan menjalankan seed demo, lalu mencetak URL dan akun login. Atur `CI=1` untuk melewati `pause` di Windows.

## Akun demo

Dibuat oleh `npm run seed` dan aman dijalankan berulang. Password peka huruf besar dan kecil.

| Peran | Email | Password | Catatan |
|---|---|---|---|
| Administrator | `admin@example.com` | `Password123` | Akses penuh |
| Supervisor | `kepsek@smk.id` | `Password123` | Akun supervisor pertama |
| Supervisor | `waka@smk.id` | `Password123` | Akun supervisor kedua, izin sama |
| Kepala TU | `kepalatu@smk.id` | `Password123` | Administrasi dan keuangan |
| Staf TU | `stafftu@smk.id` | `Password123` | Administrasi dan keuangan |
| Guru Mapel | `guru1@smk.id` | `Password123` | Penugasan mengikuti data seed |
| Wali Kelas | `wali1@smk.id` | `Password123` | Wali X RPL 1, juga guru Matematika |
| Guru | `guru@smk.id` | `guru123` | Role lama, Informatika dan Pemrograman Web |
| Orang Tua | `ortu@smk.id` | `ortu123` | Anak: `std-001` dan `std-002` |
| Guru Mapel | `guru4@smk.id`–`guru93@smk.id` | `Password123` | 90 akun guru tambahan, satu profil guru per akun |
| Orang Tua | `ortu1@smk.id`–`ortu18@smk.id` | `Password123` | Satu akun per kelas, masing-masing dua anak |

Uji login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"wali1@smk.id","password":"Password123"}'
```

Akun siswa tidak ada lagi. Data di tabel `students` tetap utuh dan diakses lewat orang tua atau wali kelas.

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
│  ├─ lib/                   # Notifikasi, kapabilitas guru, impor jadwal
│  ├─ routes/                # auth, students, teachers, schedules, teaching,
│  │                         # grades, attendances, billings, ekskul, prestasi,
│  │                         # relations, users, portal, dashboard
│  ├─ scripts/               # seed demo, seed test, seed notifikasi
│  │  ├─ seed/               # Generator data sekolah dan jadwal
│  │  └─ verifySeed.js       # Verifikasi data seed (murni dan database)
│  ├─ smoke-run.cjs          # Smoke test API, menjalankan server sendiri
│  ├─ smoke-roles.mjs        # Matriks izin, 38 pemeriksaan
│  ├─ smoke-accounts.mjs     # Siklus akun dan relasi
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
| backend | `npm run seed` | Isi data demo tanpa menghapus data lama |
| backend | `npm run seed:reset` | Backup database lalu kosongkan dan isi ulang data demo |
| backend | `npm run seed:verify` | Verifikasi data murni dan isi database |
| backend | `npm run smoke` | Jalankan server sementara dan seluruh smoke test |
| backend | `npm run seed:test` | Isi data untuk pengujian |
| backend | `npm run seed:notif` | Isi contoh notifikasi |
| backend | `npm run seed:admin` | Buat akun admin saja |
| frontend | `npm run build` | Type check (`vue-tsc`) lalu build produksi |
| frontend | `npm run check:roots` | Pastikan setiap halaman punya satu root |
| frontend | `npm run check:contrast` | Periksa kontras warna |

## Pengujian

Urutan yang disarankan dari root proyek:

```bash
cd backend
npm run seed:reset      # backup lalu isi ulang data demo sekolah
npm run seed:verify     # 47 pemeriksaan data murni + database
npm run smoke           # server sementara + smoke-roles + smoke-accounts + pembersihan

cd ../frontend
npm run build           # type check dan build produksi
npm run check:roots
npm run check:contrast
```

Catatan pengujian:

- `npm run seed:reset` membuat backup `backend/backups/school-<stamp>.db` sebelum mengosongkan tabel.
- `npm run smoke` menjalankan server sendiri, menunggu root endpoint siap, lalu menjalankan `smoke-roles.mjs` (38 pemeriksaan izin dan cakupan), `smoke-accounts.mjs` (siklus akun dan relasi), dan `smoke-clean.cjs`. Tidak perlu menyalakan backend lebih dulu.
- `smoke-accounts.mjs` membuat profil guru uji melalui API dan membersihkannya lagi. Aksi smoke (misalnya unggah bukti bayar dan tambah nilai) dapat meninggalkan notifikasi contoh; jalankan `npm run seed:reset` bila ingin data demo kembali persis seperti semula.
- Uji beban membutuhkan server yang sedang berjalan: `node backend/stress-test.js 80 25`.

## Catatan

- Tidak di-commit: `.env`, file database dan upload, hasil build, log, serta artefak agen dan audit lokal (lihat `.gitignore`).
- Data demo berisi 18 rombel, 400 siswa, 95 guru, dan 684 jadwal; Jumat libur, Sabtu dan Minggu masuk mulai pukul 10:00.
- Role `siswa`, `kepala_sekolah`, dan `waka` sudah tidak dipakai. Akun siswa lama dihapus, sedangkan `kepala_sekolah` dan `waka` digabung menjadi `supervisor`.
- Mengecek data langsung: `cd backend && node -e "const db=require('./database');console.log(db.prepare('SELECT class, COUNT(*) n FROM students GROUP BY class').all())"`.

## Troubleshooting

| Gejala | Penyebab dan solusi |
|---|---|
| Backend menolak start, `JWT_SECRET` kosong | Isi `JWT_SECRET` di `backend/.env` dengan nilai acak minimal 16 karakter. |
| `EADDRINUSE` port 3000 | Hentikan proses lain di port 3000, atau ubah `PORT` di `backend/.env` dan sesuaikan proxy Vite. |
| `better-sqlite3` gagal dipasang | Pasang Python 3 dan C++ build tools (Visual Studio Build Tools di Windows, `build-essential` di Linux), lalu ulangi `npm install`. |
| `database is locked` | Hentikan backend dan proses seed lain, lalu ulangi `npm run seed:reset`. |
| Seed tidak menambah apa pun | Itu perilaku normal bila data demo sudah ada. Pakai `npm run seed:reset` untuk mengganti total. |
| Ingin data sekolah sendiri | Ubah `backend/scripts/seed/schoolData.js` lalu `npm run seed:reset`; verifikasi dengan `npm run seed:verify`. |

---

<div align="center">
  <sub>Sistem Akademik SMK</sub>
</div>
