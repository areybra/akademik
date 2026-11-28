const express = require('express');
const router = express.Router();
const db = require('../database');
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/roleCheck');
const { attendanceScope, canWriteDailyAttendance } = require('../scope');
const { notifyAttendanceAlfa } = require('../lib/notify');

function mapAttendance(a) {
  return {
    id: a.id,
    studentId: a.student_id,
    studentName: a.student_name,
    date: a.date,
    status: a.status,
    note: a.note || ''
  };
}

// Batasi data absensi sesuai peran; dipakai untuk daftar dan statistik.
function scopeFor(user) {
  return attendanceScope(user);
}

// GET /api/attendances
router.get('/', authenticateToken, (req, res) => {
  const { date, studentId, status, from, to, class: classFilter } = req.query;
  let query = 'SELECT * FROM attendances';
  const scope = scopeFor(req.user);
  const params = [...scope.params];
  const conditions = [scope.sql];

  if (date) {
    conditions.push('date = ?');
    params.push(date);
  }
  if (from) {
    conditions.push('date >= ?');
    params.push(from);
  }
  if (to) {
    conditions.push('date <= ?');
    params.push(to);
  }
  if (studentId) {
    conditions.push('student_id = ?');
    params.push(studentId);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (classFilter) {
    conditions.push('student_id IN (SELECT id FROM students WHERE class = ?)');
    params.push(classFilter);
  }
  query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY date DESC';

  const attendances = db.prepare(query).all(...params).map(mapAttendance);
  res.json(attendances);
});

// GET /api/attendances/stats — statistik hari ini
router.get('/stats/today', authenticateToken, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const scope = scopeFor(req.user);
  const rows = db
    .prepare(`SELECT status, COUNT(*) as count FROM attendances WHERE date = ? AND (${scope.sql}) GROUP BY status`)
    .all(today, ...scope.params);

  const stats = { total: 0, present: 0, absent: 0, permission: 0 };
  for (const row of rows) {
    stats.total += row.count;
    if (row.status === 'hadir') stats.present += row.count;
    else if (row.status === 'alfa') stats.absent += row.count;
    else if (row.status === 'izin') stats.permission += row.count;
  }
  res.json(stats);
});

// POST /api/attendances — simpan satu/banyak absensi
router.post('/', authenticateToken, authorizeRoles('admin', 'kepala_tu', 'staff_tu', 'wali_kelas'), (req, res) => {
  const payload = Array.isArray(req.body.attendances)
    ? req.body.attendances
    : req.body.attendances === undefined && req.body.studentId
      ? [req.body]
      : null;

  if (!Array.isArray(payload) || payload.length === 0) {
    return res.status(400).json({ message: 'Data absensi tidak valid' });
  }

  const normalized = payload.map((a) => ({
    id: a.id || null,
    studentId: a.studentId || a.student_id,
    studentName: a.studentName || a.student_name || '',
    date: a.date,
    status: a.status || 'hadir',
    note: a.note || null
  }));

  const invalid = normalized.find((a) => !a.studentId || !a.date);
  if (invalid) {
    return res.status(400).json({ message: 'Setiap absensi wajib berisi siswa dan tanggal' });
  }

  const denied = normalized.find((a) => !canWriteDailyAttendance(req.user, a.studentId));
  if (denied) {
    return res.status(403).json({ message: 'Akses ditolak: rekap harian hanya untuk admin, staf TU, dan wali kelas kelasnya' });
  }

  const existingStmt = db.prepare(
    'SELECT id FROM attendances WHERE student_id = ? AND date = ? ORDER BY rowid ASC LIMIT 1'
  );
  const upsert = db.prepare(`
    INSERT INTO attendances (id, student_id, student_name, date, status, note)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET status = excluded.status, note = excluded.note
  `);

  const saveAll = db.transaction((list) => {
    for (const a of list) {
      const existing = a.id ? null : existingStmt.get(a.studentId, a.date);
      const id = a.id || (existing ? existing.id : `att-${a.studentId}-${a.date}`);
      upsert.run(id, a.studentId, a.studentName || '', a.date, a.status || 'hadir', a.note || null);
    }
  });

  try {
    saveAll(normalized);
    // Hanya alfa yang perlu diberitahukan ke wali kelas dan orang tua.
    for (const a of normalized.filter((row) => row.status === 'alfa')) {
      try {
        notifyAttendanceAlfa({ studentId: a.studentId, date: a.date });
      } catch (error) {
        console.error('Gagal membuat notifikasi alfa:', error.message);
      }
    }
    res.status(201).json({ message: 'Absensi berhasil disimpan', total: normalized.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/attendances/:id
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'kepala_tu', 'staff_tu', 'wali_kelas'), (req, res) => {
  const existing = db.prepare('SELECT * FROM attendances WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Data absensi tidak ditemukan' });
  if (!canWriteDailyAttendance(req.user, existing.student_id)) {
    return res.status(403).json({ message: 'Akses ditolak: rekap harian hanya untuk admin, staf TU, dan wali kelas kelasnya' });
  }

  db.prepare('DELETE FROM attendances WHERE id = ?').run(req.params.id);
  res.json({ message: 'Absensi berhasil dihapus' });
});

module.exports = router;
