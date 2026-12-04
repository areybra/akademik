/**
 * Demo seed untuk database SQLite.
 * Idempotent: aman dijalankan berulang; baris yang sudah ada tidak diubah.
 *
 * Usage:
 *   npm run seed          # tambah baris yang belum ada
 *   npm run seed:reset    # backup lalu kosongkan tabel dan isi ulang
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../database');
const { buildSchoolData } = require('./seed/schoolData');
const { buildSchedulePlan } = require('./seed/schedulePlan');

const today = new Date();
const reset = process.argv.includes('--reset');
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const ATTENDANCE_STATUSES = ['hadir', 'hadir', 'hadir', 'izin', 'hadir', 'alfa', 'hadir', 'hadir', 'hadir', 'hadir'];

const data = buildSchoolData();
const plan = buildSchedulePlan(data);
const todayStr = ymd(today);

function pad(value) {
  return String(value).padStart(2, '0');
}

function ymd(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function iso(date) {
  return date.toISOString();
}

function daysAgo(count) {
  const date = new Date(today);
  date.setDate(date.getDate() - count);
  return date;
}

function lastSchoolDays(count) {
  const days = [];
  let offset = 0;
  while (days.length < count) {
    const date = daysAgo(offset);
    offset += 1;
    if (DAY_NAMES[date.getDay()] === 'Jumat') continue;
    days.push(date);
  }
  return days;
}

function lastPeriods(count) {
  const periods = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1);
    periods.push({
      key: `${date.getFullYear()}-${pad(date.getMonth() + 1)}`,
      label: `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
    });
  }
  return periods;
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function backupDatabase() {
  db.pragma('wal_checkpoint(TRUNCATE)');
  const source = path.join(__dirname, '..', 'school.db');
  if (!fs.existsSync(source)) return null;
  const directory = path.join(__dirname, '..', 'backups');
  fs.mkdirSync(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = path.join(directory, `school-${stamp}.db`);
  fs.copyFileSync(source, target);
  return target;
}

function wipeDatabase() {
  const tables = [
    'lesson_attendances',
    'lesson_sessions',
    'attendances',
    'grades',
    'bills',
    'parent_students',
    'teacher_assignments',
    'schedules',
    'prestasi',
    'ekskul',
    'announcements',
    'notifications',
    'users',
    'teachers',
    'students',
    'settings'
  ];
  db.transaction(() => {
    for (const table of tables) db.prepare(`DELETE FROM ${table}`).run();
  })();
}

const passwordHashes = new Map();
function hashPassword(password) {
  if (!passwordHashes.has(password)) passwordHashes.set(password, bcrypt.hashSync(password, 10));
  return passwordHashes.get(password);
}

function seedUsers() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO users
      (id, name, email, password, role, class, roles, student_id, teacher_id, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const user of data.users) {
    insert.run(
      user.id,
      user.name,
      user.email,
      hashPassword(user.password),
      user.role,
      user.class || null,
      JSON.stringify(user.roles || [user.role]),
      user.student_id || null,
      user.teacher_id || null
    );
  }
}

function seedStudents() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO students
      (id, name, niup, gender, class, status, nisn, tgl_lahir, tmp_lahir, provinsi, kabupaten, kecamatan, negara)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Jawa Timur', 'Jember', 'Sumbersari', 'Indonesia')
  `);
  for (const student of data.students) {
    insert.run(
      student.id,
      student.name,
      student.niup,
      student.gender,
      student.class,
      student.status,
      student.nisn,
      student.tgl_lahir,
      student.tmp_lahir
    );
  }
}

function seedTeachers() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO teachers (id, name, niup, gender, subjects, classes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const teacher of data.teachers) {
    insert.run(
      teacher.id,
      teacher.name,
      teacher.niup,
      teacher.gender,
      JSON.stringify(plan.teacherSubjects[teacher.id] || []),
      JSON.stringify(plan.teacherClasses[teacher.id] || [])
    );
  }
}

function seedParentLinks() {
  const insert = db.prepare('INSERT OR IGNORE INTO parent_students (parent_id, student_id) VALUES (?, ?)');
  const userIdByEmail = new Map(data.users.map((user) => [user.email.toLowerCase(), user.id]));
  for (const link of data.parentLinks) {
    const parentId = userIdByEmail.get(link.email.toLowerCase());
    if (parentId) insert.run(parentId, link.studentId);
  }
}

function seedAssignments() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO teacher_assignments (id, teacher_id, subject, class) VALUES (?, ?, ?, ?)'
  );
  for (const assignment of plan.assignments) {
    insert.run(assignment.id, assignment.teacherUserId, assignment.subject, assignment.class);
  }
}

function seedSchedules() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO schedules (id, class, time, subject, teacher, teacher_id, room, day)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const schedule of plan.schedules) {
    insert.run(
      schedule.id,
      schedule.class,
      schedule.time,
      schedule.subject,
      schedule.teacher,
      schedule.teacherUserId,
      schedule.room,
      schedule.day
    );
  }
}

function seedGrades() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO grades (id, student_id, student_name, subject, score, date, teacher_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const subjects = data.generalSubjects.slice(0, 6);
  const ownerByKey = new Map(
    plan.assignments.map((assignment) => [`${assignment.class}|${assignment.subject}`, assignment.teacherUserId])
  );
  data.students.forEach((student, studentIndex) => {
    subjects.forEach((subject, subjectIndex) => {
      insert.run(
        `grade-${student.id}-${slug(subject)}`,
        student.id,
        student.name,
        subject,
        70 + ((studentIndex * 7 + subjectIndex * 3) % 26),
        ymd(daysAgo(7 + (studentIndex % 6))),
        ownerByKey.get(`${student.class}|${subject}`) || null
      );
    });
  });
}

function seedAttendances() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO attendances (id, student_id, student_name, date, status, note) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const active = data.students.filter((student) => student.status === 'siswa aktif');
  const days = lastSchoolDays(20);
  days.forEach((date, dayIndex) => {
    const dateStr = ymd(date);
    active.forEach((student, studentIndex) => {
      const status = ATTENDANCE_STATUSES[(studentIndex + dayIndex) % ATTENDANCE_STATUSES.length];
      insert.run(
        `att-${student.id}-${dateStr}`,
        student.id,
        student.name,
        dateStr,
        status,
        status === 'izin' ? 'Izin keperluan keluarga' : null
      );
    });
  });
}

function seedLessonSessions() {
  const insertSession = db.prepare(`
    INSERT OR IGNORE INTO lesson_sessions
      (id, schedule_id, date, class, subject, teacher_id, created_at, updated_at, status, submitted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRecord = db.prepare(`
    INSERT OR IGNORE INTO lesson_attendances (session_id, student_id, student_name, status, note)
    VALUES (?, ?, ?, ?, ?)
  `);
  const studentsByClass = new Map();
  for (const student of data.students) {
    if (student.status !== 'siswa aktif') continue;
    if (!studentsByClass.has(student.class)) studentsByClass.set(student.class, []);
    studentsByClass.get(student.class).push(student);
  }

  const days = lastSchoolDays(3);
  for (const date of days) {
    const dateStr = ymd(date);
    const dayName = DAY_NAMES[date.getDay()];
    const submitted = dateStr < todayStr;
    const timestamp = iso(new Date(`${dateStr}T07:00:00`));
    const submittedAt = submitted ? iso(new Date(`${dateStr}T13:45:00`)) : null;
    for (const schedule of plan.schedules.filter((row) => row.day === dayName)) {
      const sessionId = `sess-${schedule.id}-${dateStr}`;
      insertSession.run(
        sessionId,
        schedule.id,
        dateStr,
        schedule.class,
        schedule.subject,
        schedule.teacherUserId,
        timestamp,
        timestamp,
        submitted ? 'submitted' : 'draft',
        submittedAt
      );
      const classStudents = studentsByClass.get(schedule.class) || [];
      classStudents.forEach((student, index) => {
        const status = ATTENDANCE_STATUSES[(index + date.getDate()) % ATTENDANCE_STATUSES.length];
        insertRecord.run(
          sessionId,
          student.id,
          student.name,
          status,
          status === 'izin' ? 'Izin keperluan keluarga' : null
        );
      });
    }
  }
}

function seedBills() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO bills
      (id, student_id, student_name, amount, period, description, status, payment_proof, proof_filename, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)
  `);
  const periods = lastPeriods(6);
  const statuses = ['paid', 'pending_verification', 'requested', 'paid', 'requested', 'pending_verification'];
  data.students.forEach((student, studentIndex) => {
    periods.forEach((period, periodIndex) => {
      insert.run(
        `bill-${student.id}-${period.key}`,
        student.id,
        student.name,
        350000,
        period.key,
        `SPP Bulan ${period.label}`,
        statuses[(studentIndex + periodIndex) % statuses.length],
        iso(daysAgo(30 + periodIndex * 5)),
        iso(daysAgo(20 + periodIndex * 5))
      );
    });
  });
}

function seedNotifications() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO notifications
      (id, user_id, type, title, message, link, dedupe_key, read_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const rows = [
    ['notif-seed-demo-1', 'user-admin', 'session-missed', 'Sesi mengajar terlewat', 'Bahasa Indonesia (XI RPL 1) kemarin belum diisi dan terkunci otomatis.', '/teaching', false, 30],
    ['notif-seed-demo-2', 'user-guru1', 'session-submitted', 'Sesi mengajar terkirim', 'Absensi Bahasa Indonesia (X RPL 1) sudah dikirim.', '/teaching', true, 90],
    ['notif-seed-demo-3', 'user-wali1', 'attendance-alfa', 'Siswa alfa', 'Ahmad Fauzi (X RPL 1) tercatat alfa hari ini.', '/attendance', false, 20],
    ['notif-seed-demo-4', 'user-ortu', 'bill-new', 'Tagihan baru', 'Tagihan SPP bulan ini untuk Ahmad Fauzi sudah terbit.', '/billing', false, 180],
    ['notif-seed-demo-5', 'user-kepsek', 'bill-proof', 'Bukti bayar menunggu verifikasi', 'Bella Putri Lestari mengunggah bukti bayar SPP.', '/billing', false, 240]
  ];
  for (const [id, userId, type, title, message, link, read, minutesAgo] of rows) {
    const createdAt = iso(new Date(Date.now() - minutesAgo * 60 * 1000));
    insert.run(
      id,
      userId,
      type,
      title,
      message,
      link,
      `seed-demo-${id}`,
      read ? createdAt : null,
      createdAt
    );
  }
}

function seedSettings() {
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run(
    'help-contacts',
    JSON.stringify({ wa: ['+628123456789', ''], ig: ['smk_nuruljadid', ''] })
  );
}

function seedEkskul() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO ekskul (id, nama, pembina, jadwal, deskripsi, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const rows = [
    ['ekskul-001', 'PMR', 'Rina Marlina, S.Pd.', 'Senin 15:00-16:30', 'Unit Pengamalan Pertama Pada Kecelakaan untuk siswa', iso(daysAgo(30))],
    ['ekskul-002', 'Robotika', 'Budi Santoso, S.Kom.', 'Rabu 14:00-16:00', 'Pembuatan robot dan pemrograman mikrokontroler', iso(daysAgo(28))],
    ['ekskul-003', 'Basket', 'Agus Setiawan, M.Pd.', 'Sabtu 14:00-16:00', 'Kegiatan olahraga basket dan pelatihan tim', iso(daysAgo(25))],
    ['ekskul-004', 'Pramuka', 'Nurul Hidayah, S.Pd.', 'Minggu 14:00-16:00', 'Kegiatan pramuka dan keterampilan hidup di alam', iso(daysAgo(22))]
  ];
  for (const row of rows) insert.run(...row);
}

function seedPrestasi() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO prestasi (id, student_id, student_name, class, kategori, juara, event, tahun, deskripsi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const rows = [
    ['prestasi-001', 'std-001', 'Ahmad Fauzi', 'X RPL 1', 'Olimpiade Sains', 'Juara 1', 'OSN Matematika Provinsi', '2026', 'Juara pertama OSN Matematika tingkat provinsi'],
    ['prestasi-002', 'std-002', 'Bella Putri Lestari', 'X RPL 1', 'Lomba Robot', 'Juara 2', 'KRTI Robotika', '2026', 'Juara dua lomba robot terpadu'],
    ['prestasi-003', 'std-005', 'Eko Prasetyo', 'XI RPL 1', 'Olahraga', 'Juara 3', 'Piala Basket Provinsi', '2026', 'Juara tiga basket kelas menengah'],
    ['prestasi-004', 'std-007', 'Gilang Ramadhan', 'XI RPL 1', 'Ilmu Pengetahuan', 'Juara 1', 'Lomba Karya Ilmiah Remaja', '2026', 'Juara satu karya ilmiah teknologi'],
    ['prestasi-005', 'std-009', 'Irfan Maulana', 'XII TKJ 1', 'Jaringan', 'Juara 2', 'Cisco Networking Competition', '2025', 'Juara dua kompetisi jaringan nasional'],
    ['prestasi-006', 'std-010', 'Jihan Aulia', 'XII TKJ 1', 'Bahasa', 'Juara 3', 'Lomba Bahasa Indonesia', '2025', 'Juara tiga lomba bahasa Indonesia'],
    ['prestasi-007', 'std-003', 'Candra Wijaya', 'X RPL 1', 'Pemrograman', 'Juara 1', 'OSP Pemrograman Web', '2026', 'Juara satu olimpiade pemrograman web'],
    ['prestasi-008', 'std-012', 'Lestari Ningsih', 'XII TKJ 1', 'Prestasi Siswa', 'Juara 2', 'Siswa Berprestasi Tingkat Provinsi', '2026', 'Juara dua siswa berprestasi provinsi']
  ];
  for (const row of rows) insert.run(...row);
}

function summary() {
  const tables = [
    'users', 'students', 'teachers', 'parent_students', 'teacher_assignments',
    'schedules', 'grades', 'attendances', 'lesson_sessions', 'lesson_attendances',
    'bills', 'notifications', 'settings', 'ekskul', 'prestasi'
  ];
  return Object.fromEntries(tables.map((table) => [table, db.prepare(`SELECT COUNT(*) n FROM ${table}`).get().n]));
}

if (reset) {
  const backup = backupDatabase();
  if (backup) console.log(`Backup database: ${backup}`);
  wipeDatabase();
} else if (db.prepare('SELECT COUNT(*) n FROM students').get().n > 0) {
  console.warn('Data lama dipertahankan. Jalankan "npm run seed:reset" untuk mengganti dengan data demo baru.');
}

const seed = db.transaction(() => {
  seedUsers();
  seedStudents();
  seedTeachers();
  seedParentLinks();
  seedAssignments();
  seedSchedules();
  seedGrades();
  seedAttendances();
  seedLessonSessions();
  seedBills();
  seedNotifications();
  seedSettings();
  seedEkskul();
  seedPrestasi();
});

seed();

console.log('Demo seed complete.');
console.log(summary());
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
console.log('  guru4@smk.id - guru93@smk.id / Password123');
console.log('  ortu1@smk.id - ortu18@smk.id / Password123');
