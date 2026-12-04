const checks = [];
const check = (name, fn) => {
  try {
    fn();
    checks.push({ name, ok: true });
    console.log(`OK   ${name}`);
  } catch (error) {
    checks.push({ name, ok: false });
    console.error(`FAIL ${name}: ${error.message}`);
  }
};
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const { buildSchoolData } = require('./seed/schoolData');
const data = buildSchoolData();

check('18 rombel', () => assert(data.classes.length === 18, `dapat ${data.classes.length}`));
check('rombel lama ada', () => {
  for (const name of ['X RPL 1', 'XI RPL 1', 'XII TKJ 1']) assert(data.classes.includes(name), name);
});
check('400 siswa', () => assert(data.students.length === 400, `dapat ${data.students.length}`));
check('id siswa unik', () => assert(new Set(data.students.map((s) => s.id)).size === 400, 'id duplikat'));
check('niup siswa unik', () => assert(new Set(data.students.map((s) => s.niup)).size === 400, 'niup duplikat'));
check('12 siswa lama utuh', () => {
  const legacy = data.students.filter((s) => Number(s.id.slice(4)) <= 12);
  assert(legacy.length === 12, `dapat ${legacy.length}`);
  assert(legacy[0].name === 'Ahmad Fauzi' && legacy[0].class === 'X RPL 1', 'std-001 berubah');
  assert(legacy[11].status === 'siswa lulus', 'std-012 harus lulus');
});
check('ukuran kelas 22/23', () => {
  const sizes = data.classes.map((c) => data.students.filter((s) => s.class === c).length);
  assert(sizes.every((n) => n === 22 || n === 23), sizes.join(','));
  assert(sizes.filter((n) => n === 23).length === 4, 'harus 4 kelas berisi 23');
});
check('95 guru', () => assert(data.teachers.length === 95, `dapat ${data.teachers.length}`));
check('identitas guru unik', () => {
  assert(new Set(data.teachers.map((t) => t.id)).size === 95, 'id duplikat');
  assert(new Set(data.teachers.map((t) => t.niup)).size === 95, 'niup duplikat');
  assert(new Set(data.teachers.map((t) => t.name)).size === 95, 'nama duplikat');
});
check('5 guru lama utuh', () => {
  const legacy = data.teachers.filter((t) => Number(t.id.slice(8)) <= 5);
  assert(legacy.length === 5, `dapat ${legacy.length}`);
  assert(legacy[0].name === 'Budi Santoso, S.Kom.', 'teacher-001 berubah');
});
check('9 mapel umum', () => assert(data.generalSubjects.length === 9, data.generalSubjects.join(', ')));
check('gender kanonik L/P', () => {
  for (const student of data.students) assert(['L', 'P'].includes(student.gender), `${student.id}: ${student.gender}`);
  for (const teacher of data.teachers) assert(['L', 'P'].includes(teacher.gender), `${teacher.id}: ${teacher.gender}`);
});
check('4 mapel produktif per jurusan', () => {
  for (const major of data.majors) assert(major.subjects.length === 4, major.code);
});
check('119 akun', () => assert(data.users.length === 119, `dapat ${data.users.length}`));
check('email akun unik', () => assert(new Set(data.users.map((u) => u.email.toLowerCase())).size === 119, 'email duplikat'));
check('akun guru 95', () => {
  assert(data.users.filter((u) => u.teacher_id).length === 95, 'harus satu akun per guru');
  for (let i = 4; i <= 93; i++) assert(data.users.some((u) => u.email === `guru${i}@smk.id`), `guru${i}`);
  assert(Object.keys(data.teacherAccountIdByProfileId).length === 95, 'peta akun guru tidak lengkap');
});
check('akun orang tua 18', () => {
  for (let i = 1; i <= 18; i++) assert(data.users.some((u) => u.email === `ortu${i}@smk.id`), `ortu${i}`);
});
check('38 relasi orang tua', () => assert(data.parentLinks.length === 38, `dapat ${data.parentLinks.length}`));
check('13 penugasan lama', () => {
  assert(data.legacyAssignments.length === 13, `dapat ${data.legacyAssignments.length}`);
  const keys = new Set(data.legacyAssignments.map((a) => `${a.class}|${a.subject}`));
  for (const key of ['X RPL 1|Informatika', 'XII TKJ 1|Jaringan Komputer']) assert(keys.has(key), key);
});

const { buildSchedulePlan } = require('./seed/schedulePlan');
const plan = buildSchedulePlan(data);

check('234 penugasan', () => assert(plan.assignments.length === 234, `dapat ${plan.assignments.length}`));
check('penugasan unik per kelas-mapel', () => {
  const keys = new Set(plan.assignments.map((a) => `${a.class}|${a.subject}`));
  assert(keys.size === 234, `dapat ${keys.size}`);
});
check('13 penugasan lama dipertahankan', () => {
  for (const legacy of data.legacyAssignments) {
    const found = plan.assignments.find((a) => a.class === legacy.class && a.subject === legacy.subject);
    assert(found && found.teacherId === legacy.teacherId, `${legacy.class} ${legacy.subject}`);
  }
});
check('setiap guru 1-4 penugasan', () => {
  const counts = new Map(data.teachers.map((t) => [t.id, 0]));
  for (const a of plan.assignments) counts.set(a.teacherId, counts.get(a.teacherId) + 1);
  for (const [id, n] of counts) assert(n >= 1 && n <= 4, `${id} punya ${n}`);
});
check('setiap kelas 13 mapel', () => {
  for (const className of data.classes) {
    const subjects = new Set(plan.assignments.filter((a) => a.class === className).map((a) => a.subject));
    assert(subjects.size === 13, `${className} punya ${subjects.size}`);
  }
});
check('684 jadwal', () => assert(plan.schedules.length === 684, `dapat ${plan.schedules.length}`));
check('38 jadwal per kelas', () => {
  for (const className of data.classes) {
    const n = plan.schedules.filter((s) => s.class === className).length;
    assert(n === 38, `${className} punya ${n}`);
  }
});
check('Jumat kosong', () => assert(plan.schedules.every((s) => s.day !== 'Jumat'), 'ada jadwal Jumat'));
check('Sabtu dan Minggu ada', () => {
  for (const day of ['Sabtu', 'Minggu']) assert(plan.schedules.some((s) => s.day === day), day);
});
check('tidak ada guru bentrok', () => {
  const seen = new Set();
  for (const row of plan.schedules) {
    const key = `${row.day}|${row.time}|${row.teacherId}`;
    assert(!seen.has(key), key);
    seen.add(key);
  }
});
check('jadwal memakai guru penugasan', () => {
  const owner = new Map(plan.assignments.map((a) => [`${a.class}|${a.subject}`, a.teacherId]));
  for (const row of plan.schedules) {
    assert(owner.get(`${row.class}|${row.subject}`) === row.teacherId, `${row.class} ${row.subject}`);
  }
});
check('penugasan memakai akun guru yang benar', () => {
  const map = data.teacherAccountIdByProfileId;
  for (const a of plan.assignments) {
    assert(a.teacherUserId === map[a.teacherId], `${a.teacherId} -> ${a.teacherUserId}`);
  }
});
check('jam sesuai aturan', () => {
  const weekday = ['08:00 - 08:45', '08:45 - 09:30', '09:45 - 10:30', '10:30 - 11:15', '11:30 - 12:15', '12:15 - 13:00', '13:00 - 13:45'];
  const weekend = ['10:00 - 10:45', '10:45 - 11:30', '11:30 - 12:15', '12:15 - 13:00', '13:00 - 13:45'];
  for (const row of plan.schedules) {
    const allowed = ['Sabtu', 'Minggu'].includes(row.day) ? weekend : weekday;
    assert(allowed.includes(row.time), `${row.day} ${row.time}`);
  }
});

if (process.argv.includes('--db')) {
  const db = require('../database');
  const one = (sql, ...params) => db.prepare(sql).get(...params);
  const all = (sql, ...params) => db.prepare(sql).all(...params);

  check('db: 400 siswa', () => assert(one('SELECT COUNT(*) n FROM students').n === 400, 'count'));
  check('db: 95 guru', () => assert(one('SELECT COUNT(*) n FROM teachers').n === 95, 'count'));
  check('db: 18 kelas', () => assert(one('SELECT COUNT(DISTINCT class) n FROM students').n === 18, 'count'));
  check('db: 119 akun', () => assert(one('SELECT COUNT(*) n FROM users').n === 119, 'count'));
  check('db: 684 jadwal', () => assert(one('SELECT COUNT(*) n FROM schedules').n === 684, 'count'));
  check('db: 234 penugasan', () => assert(one('SELECT COUNT(*) n FROM teacher_assignments').n === 234, 'count'));
  check('db: 2400 nilai', () => assert(one('SELECT COUNT(*) n FROM grades').n === 2400, 'count'));
  check('db: 2400 tagihan', () => assert(one('SELECT COUNT(*) n FROM bills').n === 2400, 'count'));
  check('db: 7980 absensi harian', () => assert(one('SELECT COUNT(*) n FROM attendances').n === 7980, 'count'));
  check('db: ada sesi mengajar', () => assert(one('SELECT COUNT(*) n FROM lesson_sessions').n > 0, 'kosong'));
  check('db: 38 relasi orang tua', () => assert(one('SELECT COUNT(*) n FROM parent_students').n === 38, 'count'));
  check('db: gender siswa L/P', () => assert(one("SELECT COUNT(*) n FROM students WHERE gender NOT IN ('L', 'P')").n === 0, 'ada gender lain'));
  check('db: gender guru L/P', () => assert(one("SELECT COUNT(*) n FROM teachers WHERE gender NOT IN ('L', 'P')").n === 0, 'ada gender lain'));
  check('db: Jumat kosong', () => assert(one("SELECT COUNT(*) n FROM schedules WHERE day = 'Jumat'").n === 0, 'ada Jumat'));
  check('db: Minggu ada', () => assert(one("SELECT COUNT(*) n FROM schedules WHERE day = 'Minggu'").n > 0, 'kosong'));
  check('db: guru tidak bentrok', () => {
    const rows = all(`SELECT day, time, teacher_id, COUNT(*) n FROM schedules
      WHERE teacher_id IS NOT NULL GROUP BY day, time, teacher_id HAVING n > 1`);
    assert(rows.length === 0, JSON.stringify(rows.slice(0, 3)));
  });
  check('db: 12 siswa lama utuh', () => {
    const rows = all('SELECT id, name, class FROM students WHERE id <= ? ORDER BY id', 'std-012');
    assert(rows.length === 12, `dapat ${rows.length}`);
    assert(rows[0].name === 'Ahmad Fauzi', 'std-001 berubah');
  });
  check('db: 11 akun demo bisa login', () => {
    const bcrypt = require('bcryptjs');
    const accounts = [
      ['admin@example.com', 'Password123'],
      ['guru@smk.id', 'guru123'],
      ['ortu@smk.id', 'ortu123'],
      ['kepsek@smk.id', 'Password123'],
      ['waka@smk.id', 'Password123'],
      ['wali1@smk.id', 'Password123'],
      ['guru1@smk.id', 'Password123'],
      ['guru2@smk.id', 'Password123'],
      ['guru3@smk.id', 'Password123'],
      ['kepalatu@smk.id', 'Password123'],
      ['stafftu@smk.id', 'Password123']
    ];
    for (const [email, password] of accounts) {
      const user = one('SELECT password FROM users WHERE email = ?', email);
      assert(user && bcrypt.compareSync(password, user.password), email);
    }
  });
}

const failed = checks.filter((item) => !item.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length > 0) process.exit(1);
