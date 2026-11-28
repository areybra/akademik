const db = require('../database');
const { getRoles } = require('../scope');
const { todayISO, dayName, windowOf } = require('./lessonTime');

// Notifikasi disimpan per penerima. dedupe_key mencegah kejadian yang sama
// masuk dua kali (mis. sinkronisasi sesi dipanggil berulang saat polling).
let counter = 0;
const makeId = () => `notif-${Date.now()}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const insert = db.prepare(`
  INSERT OR IGNORE INTO notifications
    (id, user_id, type, title, message, link, dedupe_key, read_at, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)
`);

const formatDate = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(iso || '');
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatMoney = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(amount) || 0);

const notifyUser = (userId, payload) => {
  if (!userId) return false;
  const result = insert.run(
    makeId(),
    userId,
    payload.type,
    payload.title,
    payload.message,
    payload.link || null,
    payload.dedupeKey || null,
    new Date().toISOString()
  );
  return result.changes > 0;
};

const notifyUsers = (userIds, payload) => {
  const unique = [...new Set((userIds || []).filter(Boolean))];
  let created = 0;
  for (const id of unique) {
    if (notifyUser(id, payload)) created += 1;
  }
  return created;
};

const activeUsers = () =>
  db.prepare('SELECT id, role, roles, teacher_id, student_id, class FROM users WHERE active IS NULL OR active = 1').all();

const usersWithRoles = (roles) => {
  const wanted = new Set(roles);
  return activeUsers()
    .filter((user) => getRoles(user).some((role) => wanted.has(role)))
    .map((user) => user.id);
};

const homeroomOf = (className) =>
  activeUsers()
    .filter((user) => getRoles(user).includes('wali_kelas') && user.class === className)
    .map((user) => user.id);

const studentUserOf = (studentId) =>
  db.prepare('SELECT id FROM users WHERE student_id = ?').all(studentId).map((row) => row.id);

const parentsOf = (studentId) =>
  db.prepare('SELECT parent_id FROM parent_students WHERE student_id = ?').all(studentId).map((row) => row.parent_id);

// teacher_id pada jadwal/sesi bisa berupa users.id atau kolom teacher_id guru.
const teacherUserOf = (teacherId) => {
  if (!teacherId) return [];
  const direct = db.prepare('SELECT id FROM users WHERE id = ?').get(teacherId);
  if (direct) return [direct.id];
  return db.prepare('SELECT id FROM users WHERE teacher_id = ?').all(teacherId).map((row) => row.id);
};

const notifySessionEndingSoon = (schedule, date, filled, total) => {
  const remaining = total - filled;
  const message =
    remaining > 0
      ? `${schedule.subject} (${schedule.class}) selesai sekitar 30 menit lagi. Absensi belum lengkap: ${filled}/${total} siswa.`
      : `${schedule.subject} (${schedule.class}) selesai sekitar 30 menit lagi. Absensi sudah lengkap, jangan lupa dikirim.`;
  notifyUsers(teacherUserOf(schedule.teacher_id), {
    type: 'session-ending',
    title: 'Sesi mengajar hampir selesai',
    message,
    link: '/teaching',
    dedupeKey: `session-ending:${schedule.id}:${date}`
  });
};

const notifySessionMissed = (session, schedule) => {
  if (!schedule) return;
  const date = session?.date || '';
  const message = `${schedule.subject} (${schedule.class}) tanggal ${formatDate(date)} belum diisi dan terkunci otomatis.`;
  const payload = {
    type: 'session-missed',
    title: 'Sesi mengajar terlewat',
    message,
    link: '/teaching',
    dedupeKey: `session-missed:${session?.id || `${schedule.id}:${date}`}`
  };
  notifyUsers(teacherUserOf(session?.teacher_id || schedule.teacher_id), payload);
  notifyUsers(usersWithRoles(['admin', 'kepala_sekolah', 'waka']), payload);
};

const notifySessionSubmitted = (session, schedule) => {
  if (!session || !schedule) return;
  notifyUsers(usersWithRoles(['admin', 'kepala_sekolah', 'waka']), {
    type: 'session-submitted',
    title: 'Sesi mengajar terkirim',
    message: `${schedule.teacher || 'Guru'} mengirim absensi ${schedule.subject} (${schedule.class}) tanggal ${formatDate(session.date)}.`,
    link: '/teaching',
    dedupeKey: `session-submitted:${session.id}`
  });
};

const notifySessionUnlocked = (session, schedule) => {
  if (!session || !schedule) return;
  notifyUsers(teacherUserOf(session.teacher_id || schedule.teacher_id), {
    type: 'session-unlocked',
    title: 'Sesi dibuka kembali',
    message: `Admin membuka kunci ${schedule.subject} (${schedule.class}) tanggal ${formatDate(session.date)}. Absensi dan nilai bisa diperbaiki.`,
    link: '/teaching',
    dedupeKey: `session-unlocked:${session.id}:${session.unlocked_at || ''}`
  });
};

const notifyAttendanceAlfa = (attendance) => {
  const student = db.prepare('SELECT id, name, class FROM students WHERE id = ?').get(attendance.studentId);
  if (!student) return;
  const payload = {
    type: 'attendance-alfa',
    title: 'Siswa alfa',
    message: `${student.name} (${student.class}) tercatat alfa pada ${formatDate(attendance.date)}.`,
    link: '/attendance',
    dedupeKey: `alfa:${student.id}:${attendance.date}`
  };
  notifyUsers(homeroomOf(student.class), payload);
  notifyUsers(parentsOf(student.id), payload);
};

const notifyGrade = (grade) => {
  const student = db.prepare('SELECT id, name, class FROM students WHERE id = ?').get(grade.studentId);
  if (!student) return;
  const payload = {
    type: 'grade-new',
    title: 'Nilai baru',
    message: `Nilai ${grade.subject} ${student.name}: ${grade.score} (${formatDate(grade.date)}).`,
    link: '/grades',
    dedupeKey: `grade:${student.id}:${grade.subject}:${grade.date}`
  };
  notifyUsers(studentUserOf(student.id), payload);
  notifyUsers(parentsOf(student.id), payload);
};

const notifyBillCreated = (bill) => {
  const payload = {
    type: 'bill-new',
    title: 'Tagihan baru',
    message: `Tagihan ${bill.period} sebesar ${formatMoney(bill.amount)} untuk ${bill.student_name}.`,
    link: '/billing',
    dedupeKey: `bill-new:${bill.id}`
  };
  notifyUsers(studentUserOf(bill.student_id), payload);
  notifyUsers(parentsOf(bill.student_id), payload);
};

const notifyBillProof = (bill) => {
  notifyUsers(usersWithRoles(['admin', 'kepala_tu', 'staff_tu']), {
    type: 'bill-proof',
    title: 'Bukti bayar menunggu verifikasi',
    message: `${bill.student_name} mengunggah bukti bayar ${bill.period} sebesar ${formatMoney(bill.amount)}.`,
    link: '/billing',
    dedupeKey: `bill-proof:${bill.id}:${bill.updated_at || ''}`
  });
};

const notifyBillStatus = (bill, status) => {
  const label = status === 'paid' ? 'diterima' : status === 'rejected' ? 'ditolak' : status;
  const payload = {
    type: `bill-${status}`,
    title: `Pembayaran ${label}`,
    message: `Tagihan ${bill.period} sebesar ${formatMoney(bill.amount)} untuk ${bill.student_name} ${label}.`,
    link: '/billing',
    dedupeKey: `bill-${status}:${bill.id}:${bill.updated_at || ''}`
  };
  notifyUsers(studentUserOf(bill.student_id), payload);
  notifyUsers(parentsOf(bill.student_id), payload);
};

// Pemindaian ringan untuk kejadian yang tidak punya endpoint pemicu:
// sesi hampir selesai, sesi terlewat, bukti bayar menunggu, dan alfa hari ini.
// Dedupe key menjaga hasilnya tetap sama walau dipanggil berkali-kali.
const scanDueNotifications = () => {
  const date = todayISO();
  const day = dayName(date);
  const nowMs = Date.now();
  const soonMs = 30 * 60 * 1000;

  const schedules = db.prepare('SELECT * FROM schedules WHERE day = ?').all(day);
  for (const schedule of schedules) {
    const window = windowOf(date, schedule.time);
    if (!window) continue;
    const session = db.prepare(
      'SELECT * FROM lesson_sessions WHERE schedule_id = ? AND date = ?'
    ).get(schedule.id, date);
    const status = session?.status || 'draft';
    if (status !== 'draft' || session?.unlocked_at) continue;

    const endMs = new Date(window.endAt).getTime();
    const total = db.prepare(
      "SELECT COUNT(*) AS c FROM students WHERE class = ? AND status = 'siswa aktif'"
    ).get(schedule.class).c;

    if (nowMs > endMs) {
      // Samakan status di database dengan notifikasi yang dikirim, supaya
      // sesi benar-benar terkunci walau halaman Mengajar belum dibuka.
      if (session) {
        db.prepare(`
          UPDATE lesson_sessions SET status = 'locked', submitted_at = NULL, updated_at = ?
          WHERE id = ? AND status = 'draft'
        `).run(new Date().toISOString(), session.id);
      }
      notifySessionMissed(session || { id: `${schedule.id}:${date}`, date, teacher_id: schedule.teacher_id }, schedule);
    } else if (endMs - nowMs <= soonMs) {
      const filled = session
        ? db.prepare('SELECT COUNT(*) AS c FROM lesson_attendances WHERE session_id = ?').get(session.id).c
        : 0;
      notifySessionEndingSoon(schedule, date, filled, total);
    }
  }

  const pendingProofs = db.prepare(
    "SELECT * FROM bills WHERE status = 'pending_verification'"
  ).all();
  for (const bill of pendingProofs) notifyBillProof(bill);

  const alfaRows = db.prepare(
    "SELECT student_id, date FROM attendances WHERE date = ? AND status = 'alfa'"
  ).all(date);
  for (const row of alfaRows) {
    notifyAttendanceAlfa({ studentId: row.student_id, date: row.date });
  }
};

module.exports = {
  notifyUser,
  notifyUsers,
  notifySessionEndingSoon,
  notifySessionMissed,
  notifySessionSubmitted,
  notifySessionUnlocked,
  notifyAttendanceAlfa,
  notifyGrade,
  notifyBillCreated,
  notifyBillProof,
  notifyBillStatus,
  scanDueNotifications,
  usersWithRoles,
  homeroomOf,
  parentsOf,
  studentUserOf,
  teacherUserOf
};
