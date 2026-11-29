/**
 * Seed data dummy untuk menguji pusat notifikasi.
 * Idempotent: baris lama dengan awalan `notif-seed-` diganti, data lain aman.
 *
 * Usage:
 *   npm run seed:notif          # isi data dummy
 *   npm run seed:notif -- --clear  # hapus data dummy saja
 */
require('dotenv').config();
const db = require('../database');

const now = Date.now();
const iso = (ms) => new Date(ms).toISOString();

const formatDate = (ms) =>
  new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

const today = formatDate(now);
const yesterday = formatDate(now - 24 * 60 * 60 * 1000);
const twoDaysAgo = formatDate(now - 2 * 24 * 60 * 60 * 1000);
const threeDaysAgo = formatDate(now - 3 * 24 * 60 * 60 * 1000);

const rows = [
  // ---------- Admin: pengawasan sekolah ----------
  {
    id: 'notif-seed-admin-1', userId: 'user-admin', type: 'session-missed',
    title: 'Sesi mengajar terlewat',
    message: `Bahasa Indonesia (XI RPL 1) tanggal ${yesterday} belum diisi dan terkunci otomatis.`,
    link: '/teaching', minutesAgo: 25, read: false
  },
  {
    id: 'notif-seed-admin-2', userId: 'user-admin', type: 'session-submitted',
    title: 'Sesi mengajar terkirim',
    message: `Budi Santoso, S.Kom. mengirim absensi Informatika (X RPL 1) tanggal ${today}.`,
    link: '/teaching', minutesAgo: 70, read: false
  },
  {
    id: 'notif-seed-admin-3', userId: 'user-admin', type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: 'Bella Putri Lestari mengunggah bukti bayar SPP Desember sebesar Rp 350.000.',
    link: '/billing', minutesAgo: 180, read: false
  },
  {
    id: 'notif-seed-admin-4', userId: 'user-admin', type: 'session-unlocked',
    title: 'Sesi dibuka kembali',
    message: `Admin membuka kunci Matematika (XI RPL 1) tanggal ${twoDaysAgo}. Absensi dan nilai bisa diperbaiki.`,
    link: '/teaching', minutesAgo: 2 * 24 * 60, read: true
  },
  {
    id: 'notif-seed-admin-5', userId: 'user-admin', type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: 'Eko Prasetyo mengunggah bukti bayar SPP November sebesar Rp 350.000.',
    link: '/billing', minutesAgo: 3 * 24 * 60, read: true
  },

  // ---------- Staff TU: administrasi tagihan ----------
  {
    id: 'notif-seed-staff-1', userId: 'user-stafftu', type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: 'Ahmad Fauzi mengunggah bukti bayar SPP Desember sebesar Rp 350.000.',
    link: '/billing', minutesAgo: 45, read: false
  },
  {
    id: 'notif-seed-staff-2', userId: 'user-stafftu', type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: 'Bella Putri Lestari mengunggah bukti bayar uang kegiatan sebesar Rp 150.000.',
    link: '/billing', minutesAgo: 5 * 60, read: false
  },
  {
    id: 'notif-seed-staff-3', userId: 'user-stafftu', type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: 'Eko Prasetyo mengunggah bukti bayar SPP November sebesar Rp 350.000.',
    link: '/billing', minutesAgo: 24 * 60, read: true
  },

  // ---------- Guru Budi: sesi mengajar ----------
  {
    id: 'notif-seed-guru-1', userId: 'user-guru', type: 'session-ending',
    title: 'Sesi mengajar hampir selesai',
    message: 'Informatika (X RPL 1) selesai sekitar 30 menit lagi. Absensi belum lengkap: 2/4 siswa.',
    link: '/teaching', minutesAgo: 8, read: false
  },
  {
    id: 'notif-seed-guru-2', userId: 'user-guru', type: 'session-missed',
    title: 'Sesi mengajar terlewat',
    message: `Informatika (XI RPL 1) tanggal ${yesterday} belum diisi dan terkunci otomatis.`,
    link: '/teaching', minutesAgo: 24 * 60 + 30, read: false
  },
  {
    id: 'notif-seed-guru-3', userId: 'user-guru', type: 'session-unlocked',
    title: 'Sesi dibuka kembali',
    message: `Admin membuka kunci Pemrograman Web (X RPL 1) tanggal ${twoDaysAgo}. Absensi dan nilai bisa diperbaiki.`,
    link: '/teaching', minutesAgo: 2 * 24 * 60 + 15, read: false
  },
  {
    id: 'notif-seed-guru-4', userId: 'user-guru', type: 'session-ending',
    title: 'Sesi mengajar hampir selesai',
    message: 'Informatika (XI RPL 1) selesai sekitar 30 menit lagi. Absensi sudah lengkap, jangan lupa dikirim.',
    link: '/teaching', minutesAgo: 3 * 24 * 60, read: true
  },

  // ---------- Rina: wali kelas X RPL 1 + guru Matematika ----------
  {
    id: 'notif-seed-rina-1', userId: 'user-rina', type: 'attendance-alfa',
    title: 'Siswa alfa',
    message: `Ahmad Fauzi (X RPL 1) tercatat alfa pada ${today}.`,
    link: '/attendance', minutesAgo: 20, read: false
  },
  {
    id: 'notif-seed-rina-2', userId: 'user-rina', type: 'attendance-alfa',
    title: 'Siswa alfa',
    message: `Candra Wijaya (X RPL 1) tercatat alfa pada ${yesterday}.`,
    link: '/attendance', minutesAgo: 24 * 60 + 20, read: false
  },
  {
    id: 'notif-seed-rina-3', userId: 'user-rina', type: 'session-ending',
    title: 'Sesi mengajar hampir selesai',
    message: 'Matematika (X RPL 1) selesai sekitar 30 menit lagi. Absensi belum lengkap: 3/4 siswa.',
    link: '/teaching', minutesAgo: 2 * 60, read: false
  },
  {
    id: 'notif-seed-rina-4', userId: 'user-rina', type: 'session-missed',
    title: 'Sesi mengajar terlewat',
    message: `Matematika (XI RPL 1) tanggal ${twoDaysAgo} belum diisi dan terkunci otomatis.`,
    link: '/teaching', minutesAgo: 2 * 24 * 60, read: true
  },

  // ---------- Agus: guru Bahasa Indonesia ----------
  {
    id: 'notif-seed-agus-1', userId: 'user-agus', type: 'session-ending',
    title: 'Sesi mengajar hampir selesai',
    message: 'Bahasa Indonesia (XII TKJ 1) selesai sekitar 30 menit lagi. Absensi belum lengkap: 1/3 siswa.',
    link: '/teaching', minutesAgo: 15, read: false
  },
  {
    id: 'notif-seed-agus-2', userId: 'user-agus', type: 'session-missed',
    title: 'Sesi mengajar terlewat',
    message: `Bahasa Indonesia (XI RPL 1) tanggal ${yesterday} belum diisi dan terkunci otomatis.`,
    link: '/teaching', minutesAgo: 24 * 60 + 45, read: false
  },
  {
    id: 'notif-seed-agus-3', userId: 'user-agus', type: 'session-unlocked',
    title: 'Sesi dibuka kembali',
    message: `Admin membuka kunci Bahasa Indonesia (X RPL 1) tanggal ${threeDaysAgo}. Absensi dan nilai bisa diperbaiki.`,
    link: '/teaching', minutesAgo: 3 * 24 * 60, read: true
  },

  // ---------- Siswa: Ahmad Fauzi ----------
  {
    id: 'notif-seed-siswa-1', userId: 'user-siswa', type: 'grade-new',
    title: 'Nilai baru',
    message: `Nilai Informatika Ahmad Fauzi: 88 (${today}).`,
    link: '/grades', minutesAgo: 30, read: false
  },
  {
    id: 'notif-seed-siswa-2', userId: 'user-siswa', type: 'grade-new',
    title: 'Nilai baru',
    message: `Nilai Matematika Ahmad Fauzi: 76 (${threeDaysAgo}).`,
    link: '/grades', minutesAgo: 3 * 24 * 60, read: true
  },
  {
    id: 'notif-seed-siswa-3', userId: 'user-siswa', type: 'bill-new',
    title: 'Tagihan baru',
    message: 'Tagihan SPP Desember sebesar Rp 350.000 untuk Ahmad Fauzi.',
    link: '/billing', minutesAgo: 2 * 60, read: false
  },
  {
    id: 'notif-seed-siswa-4', userId: 'user-siswa', type: 'bill-paid',
    title: 'Pembayaran diterima',
    message: 'Tagihan SPP November sebesar Rp 350.000 untuk Ahmad Fauzi diterima.',
    link: '/billing', minutesAgo: 5 * 24 * 60, read: true
  },

  // ---------- Orang tua Siti Aminah: Ahmad Fauzi & Bella ----------
  {
    id: 'notif-seed-ortu-1', userId: 'user-ortu', type: 'attendance-alfa',
    title: 'Siswa alfa',
    message: `Ahmad Fauzi (X RPL 1) tercatat alfa pada ${today}.`,
    link: '/attendance', minutesAgo: 20, read: false
  },
  {
    id: 'notif-seed-ortu-2', userId: 'user-ortu', type: 'grade-new',
    title: 'Nilai baru',
    message: `Nilai Informatika Bella Putri Lestari: 90 (${today}).`,
    link: '/grades', minutesAgo: 40, read: false
  },
  {
    id: 'notif-seed-ortu-3', userId: 'user-ortu', type: 'bill-new',
    title: 'Tagihan baru',
    message: 'Tagihan SPP Desember sebesar Rp 350.000 untuk Ahmad Fauzi.',
    link: '/billing', minutesAgo: 2 * 60, read: false
  },
  {
    id: 'notif-seed-ortu-4', userId: 'user-ortu', type: 'bill-rejected',
    title: 'Pembayaran ditolak',
    message: 'Tagihan uang kegiatan sebesar Rp 150.000 untuk Bella Putri Lestari ditolak.',
    link: '/billing', minutesAgo: 24 * 60, read: false
  },
  {
    id: 'notif-seed-ortu-5', userId: 'user-ortu', type: 'bill-paid',
    title: 'Pembayaran diterima',
    message: 'Tagihan SPP November sebesar Rp 350.000 untuk Ahmad Fauzi diterima.',
    link: '/billing', minutesAgo: 5 * 24 * 60, read: true
  },

  // ---------- Orang tua Dewi Lestari: Eko Prasetyo ----------
  {
    id: 'notif-seed-ortu2-1', userId: 'user-ortu2', type: 'attendance-alfa',
    title: 'Siswa alfa',
    message: `Eko Prasetyo (XI RPL 1) tercatat alfa pada ${yesterday}.`,
    link: '/attendance', minutesAgo: 24 * 60 + 10, read: false
  },
  {
    id: 'notif-seed-ortu2-2', userId: 'user-ortu2', type: 'bill-new',
    title: 'Tagihan baru',
    message: 'Tagihan SPP Desember sebesar Rp 350.000 untuk Eko Prasetyo.',
    link: '/billing', minutesAgo: 6 * 60, read: false
  }
];

const clear = process.argv.includes('--clear');

db.prepare("DELETE FROM notifications WHERE id LIKE 'notif-seed-%'").run();

if (clear) {
  console.log('Data dummy notifikasi dihapus.');
  process.exit(0);
}

const insert = db.prepare(`
  INSERT INTO notifications (id, user_id, type, title, message, link, dedupe_key, read_at, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveAll = db.transaction((list) => {
  for (const row of list) {
    const createdAt = iso(now - row.minutesAgo * 60 * 1000);
    const readAt = row.read ? iso(now - Math.max(0, row.minutesAgo - 3) * 60 * 1000) : null;
    insert.run(
      row.id,
      row.userId,
      row.type,
      row.title,
      row.message,
      row.link,
      `seed:${row.id}`,
      readAt,
      createdAt
    );
  }
});

saveAll(rows);

const summary = db.prepare(`
  SELECT user_id, COUNT(*) AS total,
         SUM(CASE WHEN read_at IS NULL THEN 1 ELSE 0 END) AS unread
  FROM notifications
  WHERE id LIKE 'notif-seed-%'
  GROUP BY user_id
  ORDER BY user_id
`).all();

console.log(`Seed notifikasi: ${rows.length} baris untuk ${summary.length} pengguna.`);
for (const row of summary) {
  console.log(`  ${row.user_id}: ${row.total} notifikasi, ${row.unread} belum dibaca`);
}
