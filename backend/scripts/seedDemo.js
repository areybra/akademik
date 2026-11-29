/**
 * Demo seed for the SQLite branch.
 * Idempotent: safe to run repeatedly; existing rows are left untouched.
 * Usage: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../database');
const { v4: uuid } = require('uuid');

const today = new Date();
const iso = (d) => d.toISOString();
const ymd = (d) => d.toISOString().split('T')[0];
const daysAgo = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d;
};

const users = [
  { email: 'admin@example.com', password: 'Password123', name: 'Administrator', role: 'admin' },
  { email: 'guru@smk.id', password: 'guru123', name: 'Budi Santoso, S.Kom.', role: 'guru', teacher_id: 'teacher-001' },
  { email: 'ortu@smk.id', password: 'ortu123', name: 'Siti Aminah', role: 'orang_tua' },
  { id: 'user-kepsek', email: 'kepsek@smk.id', password: 'Password123', name: 'Kepala Sekolah', role: 'supervisor' },
  { id: 'user-waka', email: 'waka@smk.id', password: 'Password123', name: 'Wakil Kepala Sekolah', role: 'supervisor' },
  { id: 'user-wali1', email: 'wali1@smk.id', password: 'Password123', name: 'Rina Marlina, S.Pd.', role: 'wali_kelas', class: 'X RPL 1', roles: ['wali_kelas', 'guru_mapel'], teacher_id: 'teacher-002' },
  { id: 'user-guru1', email: 'guru1@smk.id', password: 'Password123', name: 'Agus Setiawan, M.Pd.', role: 'guru_mapel', teacher_id: 'teacher-003' },
  { id: 'user-guru2', email: 'guru2@smk.id', password: 'Password123', name: 'Nurul Hidayah, S.Pd.', role: 'guru_mapel', roles: ['guru_mapel'], teacher_id: 'teacher-004' },
  { id: 'user-guru3', email: 'guru3@smk.id', password: 'Password123', name: 'Hendra Gunawan, S.T.', role: 'guru_mapel', roles: ['guru_mapel'], teacher_id: 'teacher-005' },
  { id: 'user-kepalatu', email: 'kepalatu@smk.id', password: 'Password123', name: 'Kepala Tata Usaha', role: 'kepala_tu' },
  { id: 'user-stafftu', email: 'stafftu@smk.id', password: 'Password123', name: 'Staff Tata Usaha', role: 'staff_tu' }
];

const students = [
  ['std-001', 'Ahmad Fauzi', 'NJ2026001', 'Laki-laki', 'X RPL 1', 'siswa aktif'],
  ['std-002', 'Bella Putri Lestari', 'NJ2026002', 'Perempuan', 'X RPL 1', 'siswa aktif'],
  ['std-003', 'Candra Wijaya', 'NJ2026003', 'Laki-laki', 'X RPL 1', 'siswa aktif'],
  ['std-004', 'Dewi Anggraini', 'NJ2026004', 'Perempuan', 'X RPL 1', 'siswa aktif'],
  ['std-005', 'Eko Prasetyo', 'NJ2026005', 'Laki-laki', 'XI RPL 1', 'siswa aktif'],
  ['std-006', 'Fitri Handayani', 'NJ2026006', 'Perempuan', 'XI RPL 1', 'siswa aktif'],
  ['std-007', 'Gilang Ramadhan', 'NJ2026007', 'Laki-laki', 'XI RPL 1', 'siswa aktif'],
  ['std-008', 'Hana Safira', 'NJ2026008', 'Perempuan', 'XI RPL 1', 'siswa aktif'],
  ['std-009', 'Irfan Maulana', 'NJ2026009', 'Laki-laki', 'XII TKJ 1', 'siswa aktif'],
  ['std-010', 'Jihan Aulia', 'NJ2026010', 'Perempuan', 'XII TKJ 1', 'siswa aktif'],
  ['std-011', 'Kurniawan Adi', 'NJ2026011', 'Laki-laki', 'XII TKJ 1', 'siswa aktif'],
  ['std-012', 'Lestari Ningsih', 'NJ2026012', 'Perempuan', 'XII TKJ 1', 'siswa lulus']
];

const teachers = [
  ['teacher-001', 'Budi Santoso, S.Kom.', 'GJ2001', 'Laki-laki', ['Informatika', 'Pemrograman Web'], ['X RPL 1', 'XI RPL 1']],
  ['teacher-002', 'Rina Marlina, S.Pd.', 'GJ2002', 'Perempuan', ['Matematika'], ['X RPL 1', 'XI RPL 1', 'XII TKJ 1']],
  ['teacher-003', 'Agus Setiawan, M.Pd.', 'GJ2003', 'Laki-laki', ['Bahasa Indonesia'], ['X RPL 1', 'XI RPL 1', 'XII TKJ 1']],
  ['teacher-004', 'Nurul Hidayah, S.Pd.', 'GJ2004', 'Perempuan', ['Bahasa Inggris'], ['XI RPL 1', 'XII TKJ 1']],
  ['teacher-005', 'Hendra Gunawan, S.T.', 'GJ2005', 'Laki-laki', ['Jaringan Komputer'], ['XII TKJ 1']]
];

const schedules = [
  ['sched-001', 'X RPL 1', '07:00 - 08:30', 'Matematika', 'Rina Marlina, S.Pd.', 'R-101', 'Senin'],
  ['sched-002', 'X RPL 1', '08:30 - 10:00', 'Informatika', 'Budi Santoso, S.Kom.', 'Lab Kom 1', 'Senin'],
  ['sched-003', 'X RPL 1', '10:15 - 11:45', 'Bahasa Indonesia', 'Agus Setiawan, M.Pd.', 'R-101', 'Senin'],
  ['sched-004', 'X RPL 1', '13:00 - 14:30', 'Pemrograman Web', 'Budi Santoso, S.Kom.', 'Lab Kom 1', 'Senin'],
  ['sched-005', 'XI RPL 1', '07:00 - 08:30', 'Pemrograman Web', 'Budi Santoso, S.Kom.', 'Lab Kom 2', 'Senin'],
  ['sched-006', 'XI RPL 1', '08:30 - 10:00', 'Bahasa Inggris', 'Nurul Hidayah, S.Pd.', 'R-202', 'Senin'],
  ['sched-007', 'XI RPL 1', '10:15 - 11:45', 'Matematika', 'Rina Marlina, S.Pd.', 'R-202', 'Senin'],
  ['sched-008', 'XI RPL 1', '13:00 - 14:30', 'Bahasa Indonesia', 'Agus Setiawan, M.Pd.', 'R-202', 'Senin'],
  ['sched-009', 'XII TKJ 1', '07:00 - 08:30', 'Jaringan Komputer', 'Hendra Gunawan, S.T.', 'Lab Jaringan', 'Senin'],
  ['sched-010', 'XII TKJ 1', '08:30 - 10:00', 'Matematika', 'Rina Marlina, S.Pd.', 'R-303', 'Senin'],
  ['sched-011', 'XII TKJ 1', '10:15 - 11:45', 'Bahasa Inggris', 'Nurul Hidayah, S.Pd.', 'R-303', 'Senin'],
  ['sched-012', 'XII TKJ 1', '13:00 - 14:30', 'Bahasa Indonesia', 'Agus Setiawan, M.Pd.', 'R-303', 'Senin']
];

// Salin jadwal Senin ke hari lain agar setiap hari ada jadwal demo.
const scheduleVariants = ['Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].flatMap((day) =>
  schedules.map((s, i) => {
    const [id, cls, time, subject, teacher, room] = s;
    return [`${id}-${day.toLowerCase()}`, cls, time, subject, teacher, room, day];
  })
);

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const subjects = ['Matematika', 'Bahasa Indonesia', 'Pemrograman Web'];
const attendanceStatuses = ['hadir', 'hadir', 'hadir', 'hadir', 'izin', 'hadir', 'alfa', 'hadir', 'hadir', 'hadir'];

function seedUsers() {
  const find = db.prepare('SELECT id FROM users WHERE email = ?');
  const findByTeacher = db.prepare('SELECT id FROM users WHERE teacher_id = ?');
  const insert = db.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, password, role, class, roles, student_id, teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const adopt = db.prepare(
    'UPDATE users SET name = ?, email = ?, password = ?, role = ?, class = ?, roles = ? WHERE id = ?'
  );
  let added = 0;
  for (const u of users) {
    if (find.get(u.email)) continue;
    // teacher_id unik: akun guru dari seed lain (mis. rina@/agus@) bisa sudah
    // memegang teacher_id yang sama. Pakai ulang akun itu agar login demo tetap ada.
    const taken = u.teacher_id ? findByTeacher.get(u.teacher_id) : null;
    if (taken) {
      adopt.run(
        u.name,
        u.email,
        bcrypt.hashSync(u.password, 10),
        u.role,
        u.class || null,
        JSON.stringify(u.roles || [u.role]),
        taken.id
      );
      added += 1;
      continue;
    }
    added += insert.run(
      u.id || uuid(),
      u.name,
      u.email,
      bcrypt.hashSync(u.password, 10),
      u.role,
      u.class || null,
      JSON.stringify(u.roles || [u.role]),
      u.student_id || null,
      u.teacher_id || null
    ).changes;
  }
  return added;
}

function seedStudents() {
  const insert = db.prepare(
    "INSERT OR IGNORE INTO students (id, name, niup, gender, class, status) VALUES (?, ?, ?, ?, ?, ?)"
  );
  let added = 0;
  for (const s of students) added += insert.run(...s).changes;
  return added;
}

function seedTeachers() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO teachers (id, name, niup, gender, subjects, classes) VALUES (?, ?, ?, ?, ?, ?)'
  );
  let added = 0;
  for (const [id, name, niup, gender, subs, classes] of teachers) {
    added += insert.run(id, name, niup, gender, JSON.stringify(subs), JSON.stringify(classes)).changes;
  }
  return added;
}

function seedSchedules() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO schedules (id, class, time, subject, teacher, teacher_id, room, day)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const accountByTeacher = new Map(
    db.prepare('SELECT t.name, u.id FROM teachers t JOIN users u ON u.teacher_id = t.id').all()
      .map((row) => [row.name, row.id])
  );
  let added = 0;
  for (const s of [...schedules, ...scheduleVariants]) {
    added += insert.run(s[0], s[1], s[2], s[3], s[4], accountByTeacher.get(s[4]) || null, s[5], s[6]).changes;
  }
  // Baris lama bisa punya day kosong; isi agar muncul di filter hari.
  db.prepare("UPDATE schedules SET day = 'Senin' WHERE day IS NULL OR day = '' OR day = 'Belum ditentukan'").run();
  return added;
}

// Sesi mengajar + presensi 7 hari terakhir agar halaman Mengajar tidak kosong.
function seedLessonSessions() {
  const insertSession = db.prepare(`
    INSERT OR IGNORE INTO lesson_sessions
      (id, schedule_id, date, class, subject, teacher_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRecord = db.prepare(
    'INSERT OR IGNORE INTO lesson_attendances (session_id, student_id, student_name, status, note) VALUES (?, ?, ?, ?, ?)'
  );
  const findTeacher = db.prepare('SELECT id FROM users WHERE name = ?');
  const studentRows = db.prepare("SELECT id, name FROM students WHERE class = ? AND status = 'siswa aktif' ORDER BY name");
  const schedulesOfDay = db.prepare('SELECT * FROM schedules WHERE day = ?');
  let added = 0;
  for (let d = 0; d < 7; d++) {
    const date = daysAgo(d);
    const isoDate = ymd(date);
    const day = DAY_NAMES[date.getDay()];
    for (const row of schedulesOfDay.all(day)) {
      const teacher = row.teacher_id ? { id: row.teacher_id } : findTeacher.get(row.teacher);
      const sessionId = `sess-${row.id}-${isoDate}`;
      added += insertSession.run(
        sessionId, row.id, isoDate, row.class, row.subject,
        teacher ? teacher.id : 'user-guru1', iso(date), iso(date)
      ).changes;
      studentRows.all(row.class).forEach((s, idx) => {
        const status = attendanceStatuses[(idx + date.getDate()) % attendanceStatuses.length];
        added += insertRecord.run(
          sessionId, s.id, s.name, status, status === 'izin' ? 'Izin keperluan keluarga' : null
        ).changes;
      });
    }
  }
  // Sesi hari-hari sebelumnya dianggap sudah dikirim agar status terkunci terlihat.
  db.prepare(`
    UPDATE lesson_sessions
    SET status = 'submitted', submitted_at = updated_at
    WHERE status = 'draft' AND date < ?
      AND EXISTS (SELECT 1 FROM lesson_attendances la WHERE la.session_id = lesson_sessions.id)
  `).run(ymd(today));
  return added;
}

function seedGrades() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO grades (id, student_id, student_name, subject, score, date) VALUES (?, ?, ?, ?, ?, ?)'
  );
  let added = 0;
  let i = 0;
  for (const s of students) {
    for (const subject of subjects) {
      const score = 72 + ((i * 7 + subject.length) % 25);
      const id = `grade-${s[0]}-${subject.replace(/\s+/g, '-').toLowerCase()}`;
      added += insert.run(id, s[0], s[1], subject, score, ymd(daysAgo(10 + (i % 5)))).changes;
      i++;
    }
  }
  return added;
}

function seedAttendances() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO attendances (id, student_id, student_name, date, status, note) VALUES (?, ?, ?, ?, ?, ?)'
  );
  let added = 0;
  for (let d = 0; d < 7; d++) {
    const date = ymd(daysAgo(d));
    students.forEach((s, idx) => {
      const status = attendanceStatuses[(idx + d) % attendanceStatuses.length];
      const note = status === 'izin' ? 'Izin keperluan keluarga' : null;
      added += insert.run(`att-${s[0]}-${date}`, s[0], s[1], date, status, note).changes;
    });
  }
  return added;
}

function seedBills() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO bills
      (id, student_id, student_name, amount, period, description, status, payment_proof, proof_filename, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const periods = [
    ['2026-09', 'September 2026'],
    ['2026-10', 'Oktober 2026'],
    ['2026-11', 'November 2026']
  ];
  const statuses = ['paid', 'pending_verification', 'requested', 'paid'];
  let added = 0;
  students.forEach((s, idx) => {
    periods.forEach(([period, label], pIdx) => {
      const status = statuses[(idx + pIdx) % statuses.length];
      added += insert.run(
        `bill-${s[0]}-${period}`,
        s[0],
        s[1],
        350000,
        period,
        `SPP Bulan ${label}`,
        status,
        null,
        null,
        iso(daysAgo(30 - pIdx * 5)),
        iso(daysAgo(20 - pIdx * 5))
      ).changes;
    });
  });
  return added;
}

function seedSettings() {
  const insert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  return insert.run(
    'help-contacts',
    JSON.stringify({ wa: ['+628123456789', ''], ig: ['smk_nuruljadid', ''] })
  ).changes;
}

function seedEkskul() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO ekskul (id, nama, pembina, jadwal, deskripsi, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const rows = [
    ['ekskul-001', 'PMR', 'Rina Marlina, S.Pd.', 'Senin 15:00-16:30', 'Unit Pengamalan Pertama Pada Kecelakaan untuk siswa', iso(daysAgo(30))],
    ['ekskul-002', 'Robotika', 'Budi Santoso, S.Kom.', 'Rabu 14:00-16:00', 'Pembuatan robot dan pemrograman mikrokontroler', iso(daysAgo(28))],
    ['ekskul-003', 'Basket', 'Agus Setiawan, M.Pd.', 'Jumat 16:00-18:00', 'Kegiatan olahraga basket dan pelatihan tim', iso(daysAgo(25))],
    ['ekskul-004', 'Pramuka', 'Nurul Hidayah, S.Pd.', 'Sabtu 08:00-11:00', 'Kegiatan pramuka dan keterampilan hidup di alam', iso(daysAgo(22))]
  ];
  let added = 0;
  for (const e of rows) added += insert.run(...e).changes;
  return added;
}

function seedPrestasi() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO prestasi (id, student_id, student_name, class, kategori, juara, event, tahun, deskripsi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const rows = [
    ['prestasi-001', 'std-001', 'Ahmad Fauzi', 'X RPL 1', 'Olimpiade Sains', 'Juara 1', 'OSN Matematika Provinsi', '2026', 'Juara pertama OSN Matematika tingkat provinsi'],
    ['prestasi-002', 'std-002', 'Bella Putri Lestari', 'X RPL 1', 'Lomba Robot', 'Juara 2', 'KRTI Robotika', '2026', 'Juara dua lomba robot terpadu'],
    ['prestasi-003', 'std-005', 'Eko Prasetyo', 'XI RPL 1', 'Olahraga', 'Juara 3', 'Piala Baskot Provinsi', '2026', 'Juara tiga basket kelas menengah'],
    ['prestasi-004', 'std-007', 'Gilang Ramadhan', 'XI RPL 1', 'Ilmu Pengetahuan', 'Juara 1', 'Lomba Karya Ilmiah Remaja', '2026', 'Juara satu karya ilmiah teknologi'],
    ['prestasi-005', 'std-009', 'Irfan Maulana', 'XII TKJ 1', 'Jaringan', 'Juara 2', 'Cisco Networking Competition', '2025', 'Juara dua kompetisi jaringan nasional'],
    ['prestasi-006', 'std-010', 'Jihan Aulia', 'XII TKJ 1', 'Bahasa', 'Juara 3', 'Lomba Bahasa Indonesia', '2025', 'Juara tiga lomba alfabetisasi'],
    ['prestasi-007', 'std-003', 'Candra Wijaya', 'X RPL 1', 'Pemrograman', 'Juara 1', 'OSP Pemrograman Web', '2026', 'Juara satu olahraga pemrograman web'],
    ['prestasi-008', 'std-012', 'Lestari Ningsih', 'XII TKJ 1', 'Prestasi Siswa', 'Juara 2', 'Siswa Berprestasi Tingkat Provinsi', '2026', 'Juara dua siswa berprestasi provinsi']
  ];
  let added = 0;
  for (const p of rows) added += insert.run(...p).changes;
  return added;
}

function seedRelations() {
  const findUser = db.prepare('SELECT id FROM users WHERE email = ?');
  const ortu = findUser.get('ortu@smk.id');
  const guru1 = findUser.get('guru1@smk.id');
  const guru2 = findUser.get('guru2@smk.id');
  const guru3 = findUser.get('guru3@smk.id');
  const guru = findUser.get('guru@smk.id');

  const linkParent = db.prepare(
    'INSERT OR IGNORE INTO parent_students (parent_id, student_id) VALUES (?, ?)'
  );
  let added = 0;
  if (ortu) {
    for (const studentId of ['std-001', 'std-002']) added += linkParent.run(ortu.id, studentId).changes;
  }
  const wali = findUser.get('wali1@smk.id');

  const assign = db.prepare(
    'INSERT OR IGNORE INTO teacher_assignments (id, teacher_id, subject, class) VALUES (?, ?, ?, ?)'
  );
  // Satu mapel + kelas hanya boleh punya satu guru penanggung jawab nilai.
  const rows = [];
  if (guru) {
    rows.push(
      [guru.id, 'Informatika', 'X RPL 1'],
      [guru.id, 'Pemrograman Web', 'X RPL 1'],
      [guru.id, 'Informatika', 'XI RPL 1'],
      [guru.id, 'Pemrograman Web', 'XI RPL 1']
    );
  }
  if (wali) {
    rows.push(
      [wali.id, 'Matematika', 'X RPL 1'],
      [wali.id, 'Matematika', 'XI RPL 1'],
      [wali.id, 'Matematika', 'XII TKJ 1']
    );
  }
  if (guru1) {
    rows.push(
      [guru1.id, 'Bahasa Indonesia', 'X RPL 1'],
      [guru1.id, 'Bahasa Indonesia', 'XI RPL 1'],
      [guru1.id, 'Bahasa Indonesia', 'XII TKJ 1']
    );
  }
  if (guru2) {
    rows.push(
      [guru2.id, 'Bahasa Inggris', 'XI RPL 1'],
      [guru2.id, 'Bahasa Inggris', 'XII TKJ 1']
    );
  }
  if (guru3) {
    rows.push([guru3.id, 'Jaringan Komputer', 'XII TKJ 1']);
  }
  for (const [teacherId, subject, className] of rows) {
    const id = `assign-${teacherId}-${subject}-${className}`.replace(/\s+/g, '-').toLowerCase();
    added += assign.run(id, teacherId, subject, className).changes;
  }
  return added;
}

const run = db.transaction(() => ({
  users: seedUsers(),
  students: seedStudents(),
  teachers: seedTeachers(),
  schedules: seedSchedules(),
  grades: seedGrades(),
  attendances: seedAttendances(),
  lessonSessions: seedLessonSessions(),
  bills: seedBills(),
  settings: seedSettings(),
  ekskul: seedEkskul(),
  prestasi: seedPrestasi(),
  relations: seedRelations()
}));

const added = run();
console.log('Demo seed complete. Inserted rows:', added);
console.log('Logins:');
console.log('  admin@example.com / Password123');
console.log('  guru@smk.id / guru123');
console.log('  ortu@smk.id / ortu123');
console.log('  kepsek@smk.id / Password123');
console.log('  waka@smk.id / Password123');
console.log('  wali1@smk.id / Password123');
console.log('  guru1@smk.id / Password123');
console.log('  guru2@smk.id / Password123');
console.log('  guru3@smk.id / Password123');
console.log('  kepalatu@smk.id / Password123');
console.log('  stafftu@smk.id / Password123');
