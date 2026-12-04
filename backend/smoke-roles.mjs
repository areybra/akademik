// Smoke test role/permission matrix. Run: node smoke-roles.mjs
const BASE = 'http://localhost:3000/api';

async function login(email, password) {  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`login ${email} failed: ${r.status} ${JSON.stringify(j)}`);
  return j.token;
}

async function req(token, method, path, body) {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let j = null;
  try { j = await r.json(); } catch {}
  return { status: r.status, body: j };
}

const users = {
  admin: ['admin@example.com', 'Password123'],
  kepsek: ['kepsek@smk.id', 'Password123'],
  waka: ['waka@smk.id', 'Password123'],
  wali1: ['wali1@smk.id', 'Password123'],
  guru1: ['guru1@smk.id', 'Password123'],
  guru3: ['guru3@smk.id', 'Password123'],
  kepalatu: ['kepalatu@smk.id', 'Password123'],
  stafftu: ['stafftu@smk.id', 'Password123'],
  ortu: ['ortu@smk.id', 'ortu123'],
};

const tokens = {};
for (const [k, [e, p]] of Object.entries(users)) {
  try { tokens[k] = await login(e, p); } catch (err) { console.log(`LOGIN FAIL ${k}: ${err.message}`); }
}

const results = [];
function check(name, actual, expected) {
  const ok = actual === expected;
  results.push({ name, actual, expected, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${actual} (expected ${expected})`);
}

// Body error (mis. 401/403) berbentuk objek; jangan sampai skrip crash.
const list = (res) => (Array.isArray(res?.body) ? res.body : []);

// helpers
async function status(who, method, path, body) {
  return (await req(tokens[who], method, path, body)).status;
}

// Tagihan / billings
check('guru_mapel GET /bills = 403', await status('guru1', 'GET', '/bills'), 403);
check('wali_kelas GET /bills = 200', await status('wali1', 'GET', '/bills'), 200);
check('wali_kelas POST /bills = 403', await status('wali1', 'POST', '/bills', { studentId: 'x', amount: 1, dueDate: '2026-01-01' }), 403);
check('kepala_tu GET /bills = 200', await status('kepalatu', 'GET', '/bills'), 200);
check('staff_tu GET /bills = 200', await status('stafftu', 'GET', '/bills'), 200);
check('supervisor GET /bills = 200', await status('kepsek', 'GET', '/bills'), 200);

// Students read
check('guru_mapel GET /students = 200', await status('guru1', 'GET', '/students'), 200);
check('wali_kelas GET /students = 200', await status('wali1', 'GET', '/students'), 200);

// Students write
check('wali_kelas POST /students = 403', await status('wali1', 'POST', '/students', { name: 'x', niup: 'x', gender: 'L', class: 'X RPL 1' }), 403);
check('staff_tu POST /students = 201/200', [200, 201].includes(await status('stafftu', 'POST', '/students', { name: 'Smoke Test', niup: 'SMOKE-' + Date.now(), gender: 'L', class: 'X RPL 1' })), true);

// Ekskul write
check('guru_mapel POST /ekskul = 403', await status('guru1', 'POST', '/ekskul', { name: 'x' }), 403);
check('supervisor POST /ekskul = 201/200', [200, 201].includes(await status('waka', 'POST', '/ekskul', { nama: 'Smoke Ekskul', deskripsi: 'x' })), true);
const newAssignment = await req(tokens.waka, 'POST', '/relations/teacher-assignments', { teacherEmail: 'guru2@smk.id', subject: 'Bahasa Inggris', class: 'X UJI 1' });
check('supervisor POST /teacher-assignments = 201/200', [200, 201].includes(newAssignment.status), true);
if (newAssignment.body?.id) await req(tokens.admin, 'DELETE', `/relations/teacher-assignments/${newAssignment.body.id}`);

// Grades read scoping
const waliGrades = await req(tokens.wali1, 'GET', '/grades');
check('wali_kelas GET /grades = 200', waliGrades.status, 200);
const guruGrades = await req(tokens.guru1, 'GET', '/grades');
check('guru_mapel GET /grades = 200', guruGrades.status, 200);

// Attendance read
check('wali_kelas GET /attendances = 200', await status('wali1', 'GET', '/attendances'), 200);
check('guru_mapel POST /attendances = 403', await status('guru1', 'POST', '/attendances', {}), 403);

// Teachers
check('wali_kelas GET /teachers = 200', await status('wali1', 'GET', '/teachers'), 200);
check('wali_kelas POST /teachers = 403', await status('wali1', 'POST', '/teachers', { name: 'x', niup: 'x', gender: 'L' }), 403);

// Data scoping (core of this feature)
const waliStudents = await req(tokens.wali1, 'GET', '/students');
const waliClasses = [...new Set(list(waliStudents).map((s) => s.class))];
// wali_kelas melihat kelas walinya (X RPL 1) UNION kelas yang diampu sebagai guru_mapel.
const waliExpectedClasses = ['X RPL 1', 'XI RPL 1', 'XII TKJ 1'];
check('wali_kelas /students = kelas wali + kelas yang diampu', list(waliStudents).length > 0 && waliClasses.every((c) => waliExpectedClasses.includes(c)), true);

const siswaStudents = await req(tokens.ortu, 'GET', '/students');
check('orang_tua /students only children', list(siswaStudents).length <= 2, true);

const guruBills = await req(tokens.guru1, 'GET', '/bills');
check('guru_mapel /bills body has no data', guruBills.status === 403 && !Array.isArray(guruBills.body), true);

const waliGradesScopedRes = await req(tokens.wali1, 'GET', '/grades');
const waliStudentIds = new Set(list(waliStudents).map((s) => s.id));
const waliGradesScoped = list(waliGradesScopedRes).every((g) => waliStudentIds.has(g.studentId));
check('wali_kelas /grades hanya siswa dalam cakupan', waliGradesScoped, true);

// Relasi orang tua -> anak
const ortuStudents = await req(tokens.ortu, 'GET', '/students');
const ortuIds = list(ortuStudents).map((s) => s.id).sort().join(',');
check('orang_tua /students hanya anak sendiri', ortuIds === 'std-001,std-002', true);

const ortuGrades = await req(tokens.ortu, 'GET', '/grades');
check('orang_tua /grades hanya anak sendiri', list(ortuGrades).length > 0 && list(ortuGrades).every((g) => ['std-001', 'std-002'].includes(g.studentId)), true);

const ortuBills = await req(tokens.ortu, 'GET', '/bills');
check('orang_tua /bills hanya anak sendiri', list(ortuBills).length > 0 && list(ortuBills).every((b) => ['std-001', 'std-002'].includes(b.student_id)), true);

const allBills = list(await req(tokens.admin, 'GET', '/bills'));
const otherBill = allBills.find((b) => !['std-001', 'std-002'].includes(b.student_id));
check('orang_tua PUT tagihan anak lain = 403', (await req(tokens.ortu, 'PUT', `/bills/${otherBill.id}`, { paymentProof: 'data:image/png;base64,AA==', proofFilename: 'bukti.png' })).status, 403);
check('orang_tua PUT tagihan anak sendiri = 200', (await req(tokens.ortu, 'PUT', `/bills/${list(ortuBills)[0].id}`, { paymentProof: 'data:image/png;base64,AA==', proofFilename: 'bukti.png' })).status, 200);

// Relasi guru -> mapel/kelas (guru1 = Agus; penugasan mengikuti data seed)
const guruOwnAssignments = list(await req(tokens.guru1, 'GET', '/teaching/assignments'));
const guruClasses = [...new Set(guruOwnAssignments.map((a) => a.class))];
const guruSubjects = new Set(guruOwnAssignments.map((a) => a.subject));
check('guru1 punya penugasan', guruOwnAssignments.length > 0, true);
const guruStudents = await req(tokens.guru1, 'GET', '/students');
check('guru_mapel /students hanya kelas yang diampu', list(guruStudents).length > 0 && list(guruStudents).every((s) => guruClasses.includes(s.class)), true);

const guruGradesScoped = await req(tokens.guru1, 'GET', '/grades');
check('guru_mapel /grades hanya mapel yang diampu', list(guruGradesScoped).length > 0 && list(guruGradesScoped).every((g) => guruSubjects.has(g.subject)), true);

const allStudents = list(await req(tokens.admin, 'GET', '/students'));
const allAssignments = list(await req(tokens.admin, 'GET', '/relations/teacher-assignments'));
const xStudent = list(guruStudents)[0];
const xAssignment = guruOwnAssignments.find((a) => a.class === xStudent.class);
const xiStudent = allStudents.find((s) => s.class === 'XI RPL 1');
const foreignSubject = allAssignments.map((a) => a.subject).find((subject) => !guruSubjects.has(subject));
const guru3Classes = new Set(
  list(await req(tokens.guru3, 'GET', '/teaching/assignments'))
    .filter((a) => a.subject === 'Jaringan Komputer')
    .map((a) => a.class)
);
const outsiderStudent = allStudents.find((s) => !guru3Classes.has(s.class));
const gradeBody = (student, subject) => ({ studentId: student.id, studentName: student.name, subject, score: 90, date: '2030-01-01' });
check('guru_mapel POST nilai mapel lain = 403', (await req(tokens.guru1, 'POST', '/grades', gradeBody(xStudent, foreignSubject))).status, 403);
check('guru3 POST nilai kelas lain = 403', (await req(tokens.guru3, 'POST', '/grades', gradeBody(outsiderStudent, 'Jaringan Komputer'))).status, 403);
const goodGrade = await req(tokens.guru1, 'POST', '/grades', gradeBody(xStudent, xAssignment.subject));
check('guru_mapel POST nilai mapel sendiri = 201', goodGrade.status, 201);
if (goodGrade.body?.id) await req(tokens.admin, 'DELETE', `/grades/${goodGrade.body.id}`);

const attBody = (student) => ({ attendances: [{ studentId: student.id, studentName: student.name, date: '2030-01-01', status: 'hadir' }] });
check('wali_kelas POST absensi kelas lain = 403', (await req(tokens.wali1, 'POST', '/attendances', attBody(xiStudent))).status, 403);
check('wali_kelas POST absensi kelas sendiri = 201', (await req(tokens.wali1, 'POST', '/attendances', attBody(xStudent))).status, 201);
await req(tokens.admin, 'DELETE', `/attendances/att-${xStudent.id}-2030-01-01`);

// API relasi
check('wali_kelas GET /relations/parents = 403', (await req(tokens.wali1, 'GET', '/relations/parents')).status, 403);
check('admin GET relations = 200', (await req(tokens.admin, 'GET', '/relations/teacher-assignments')).status, 200);

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) { console.log('FAILURES:', JSON.stringify(failed, null, 2)); process.exit(1); }
