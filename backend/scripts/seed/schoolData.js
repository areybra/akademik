// Data sekolah deterministik untuk seed demo: 6 jurusan, 18 rombel, 400 siswa, 95 guru.
const GENERAL_SUBJECTS = [
  'Pendidikan Agama',
  'Informatika',
  'PPKn',
  'Bahasa Indonesia',
  'Matematika',
  'Bahasa Inggris',
  'PJOK',
  'Sejarah Indonesia',
  'Seni Budaya'
];

const MAJORS = [
  {
    code: 'RPL',
    name: 'Rekayasa Perangkat Lunak',
    room: 'Lab Kom 1',
    subjects: ['Pemrograman Web', 'Pemrograman Mobile', 'Basis Data', 'Pemodelan Perangkat Lunak']
  },
  {
    code: 'TKJ',
    name: 'Teknik Komputer dan Jaringan',
    room: 'Lab Jaringan',
    subjects: ['Jaringan Komputer', 'Administrasi Server', 'Keamanan Jaringan', 'Komunikasi Data']
  },
  {
    code: 'MM',
    name: 'Multimedia',
    room: 'Studio Multimedia',
    subjects: ['Desain Grafis', 'Animasi 2D', 'Videografi', 'Fotografi']
  },
  {
    code: 'APHPi',
    name: 'Agribisnis Perikanan Hias dan Pangan Ikan',
    room: 'Lab Perikanan',
    subjects: ['Produksi Hasil Perikanan', 'Pengolahan Hasil Perikanan', 'Kesehatan Ikan', 'Penyuluhan Perikanan']
  },
  {
    code: 'TPTL',
    name: 'Teknik Pembangkit Tenaga Listrik',
    room: 'Lab Listrik',
    subjects: ['Instalasi Tenaga Listrik', 'Mesin Listrik', 'Jaringan Distribusi', 'Kendali Elektronik']
  },
  {
    code: 'DPB',
    name: 'Desain Produk Busana',
    room: 'Ruang Busana',
    subjects: ['Desain Busana', 'Pembuatan Pola', 'Teknik Menjahit', 'Kewirausahaan Busana']
  }
];

const LEGACY_STUDENTS = [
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

const LEGACY_TEACHERS = [
  ['teacher-001', 'Budi Santoso, S.Kom.', 'GJ2001', 'Laki-laki', 'RPL'],
  ['teacher-002', 'Rina Marlina, S.Pd.', 'GJ2002', 'Perempuan', 'general'],
  ['teacher-003', 'Agus Setiawan, M.Pd.', 'GJ2003', 'Laki-laki', 'general'],
  ['teacher-004', 'Nurul Hidayah, S.Pd.', 'GJ2004', 'Perempuan', 'general'],
  ['teacher-005', 'Hendra Gunawan, S.T.', 'GJ2005', 'Laki-laki', 'TKJ']
];

const LEGACY_ASSIGNMENTS = [
  ['teacher-001', 'Informatika', 'X RPL 1'],
  ['teacher-001', 'Pemrograman Web', 'X RPL 1'],
  ['teacher-001', 'Informatika', 'XI RPL 1'],
  ['teacher-001', 'Pemrograman Web', 'XI RPL 1'],
  ['teacher-002', 'Matematika', 'X RPL 1'],
  ['teacher-002', 'Matematika', 'XI RPL 1'],
  ['teacher-002', 'Matematika', 'XII TKJ 1'],
  ['teacher-003', 'Bahasa Indonesia', 'X RPL 1'],
  ['teacher-003', 'Bahasa Indonesia', 'XI RPL 1'],
  ['teacher-003', 'Bahasa Indonesia', 'XII TKJ 1'],
  ['teacher-004', 'Bahasa Inggris', 'XI RPL 1'],
  ['teacher-004', 'Bahasa Inggris', 'XII TKJ 1'],
  ['teacher-005', 'Jaringan Komputer', 'XII TKJ 1']
];

const DEMO_USERS = [
  { id: 'user-admin', email: 'admin@example.com', password: 'Password123', name: 'Administrator', role: 'admin', roles: ['admin'] },
  { id: 'user-guru', email: 'guru@smk.id', password: 'guru123', name: 'Budi Santoso, S.Kom.', role: 'guru', roles: ['guru'], teacher_id: 'teacher-001' },
  { id: 'user-ortu', email: 'ortu@smk.id', password: 'ortu123', name: 'Siti Aminah', role: 'orang_tua', roles: ['orang_tua'] },
  { id: 'user-kepsek', email: 'kepsek@smk.id', password: 'Password123', name: 'Kepala Sekolah', role: 'supervisor', roles: ['supervisor'] },
  { id: 'user-waka', email: 'waka@smk.id', password: 'Password123', name: 'Wakil Kepala Sekolah', role: 'supervisor', roles: ['supervisor'] },
  { id: 'user-wali1', email: 'wali1@smk.id', password: 'Password123', name: 'Rina Marlina, S.Pd.', role: 'wali_kelas', class: 'X RPL 1', roles: ['wali_kelas', 'guru_mapel'], teacher_id: 'teacher-002' },
  { id: 'user-guru1', email: 'guru1@smk.id', password: 'Password123', name: 'Agus Setiawan, M.Pd.', role: 'guru_mapel', roles: ['guru_mapel'], teacher_id: 'teacher-003' },
  { id: 'user-guru2', email: 'guru2@smk.id', password: 'Password123', name: 'Nurul Hidayah, S.Pd.', role: 'guru_mapel', roles: ['guru_mapel'], teacher_id: 'teacher-004' },
  { id: 'user-guru3', email: 'guru3@smk.id', password: 'Password123', name: 'Hendra Gunawan, S.T.', role: 'guru_mapel', roles: ['guru_mapel'], teacher_id: 'teacher-005' },
  { id: 'user-kepalatu', email: 'kepalatu@smk.id', password: 'Password123', name: 'Kepala Tata Usaha', role: 'kepala_tu', roles: ['kepala_tu'] },
  { id: 'user-stafftu', email: 'stafftu@smk.id', password: 'Password123', name: 'Staff Tata Usaha', role: 'staff_tu', roles: ['staff_tu'] }
];

const FIRST_NAMES = [
  'Ayu', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hafiz', 'Indah', 'Joko',
  'Kartika', 'Lukman', 'Maya', 'Naufal', 'Oktavia', 'Putra', 'Rani', 'Sultan', 'Tari'
];
const LAST_NAMES = [
  'Pratama', 'Saputra', 'Wulandari', 'Hidayat', 'Ramadhani', 'Kusuma', 'Maulana', 'Safitri',
  'Nugroho', 'Anggraini', 'Firmansyah', 'Lestari', 'Permana', 'Handayani', 'Setiawan',
  'Rahmawati', 'Syahputra', 'Damayanti', 'Wibowo', 'Aulia'
];
const CITIES = ['Jember', 'Bondowoso', 'Situbondo', 'Probolinggo', 'Lumajang', 'Banyuwangi'];
const PARENT_NAMES = [
  'Siti Aminah', 'Dewi Lestari', 'Rina Wati', 'Sri Handayani', 'Endang Sulastri', 'Yuni Astuti',
  'Bambang Sutrisno', 'Agus Salim', 'Hasan Basri', 'Dedi Kurniawan', 'Rudi Hartono', 'Imam Syafi',
  'Lilis Suryani', 'Murni Asih', 'Ningsih Rahayu', 'Wati Sumarni', 'Teguh Santoso', 'Joko Purnomo'
];

const titleForArea = (area) => {
  if (area === 'RPL') return 'S.Kom.';
  if (area === 'TKJ' || area === 'TPTL') return 'S.T.';
  if (area === 'MM') return 'S.Sn.';
  if (area === 'APHPi') return 'S.Pi.';
  return 'S.Pd.';
};

const teacherAreaForNumber = (number) => {
  if (number === 1) return 'RPL';
  if (number === 2 || number === 3 || number === 4) return 'general';
  if (number === 5) return 'TKJ';
  if (number <= 49) return 'general';
  if (number <= 56) return 'RPL';
  if (number <= 63) return 'TKJ';
  if (number <= 71) return 'MM';
  if (number <= 79) return 'APHPi';
  if (number <= 87) return 'TPTL';
  return 'DPB';
};

const pad3 = (value) => String(value).padStart(3, '0');

function buildClasses() {
  const classes = [];
  for (const major of MAJORS) {
    for (const level of ['X', 'XI', 'XII']) classes.push(`${level} ${major.code} 1`);
  }
  return classes;
}

function buildTeachers() {
  const teachers = LEGACY_TEACHERS.map(([id, name, niup, gender, area]) => ({ id, name, niup, gender, area }));
  for (let number = 6; number <= 95; number += 1) {
    const index = number - 6;
    const area = teacherAreaForNumber(number);
    const name = `${FIRST_NAMES[index % FIRST_NAMES.length]} ${LAST_NAMES[(index * 7) % LAST_NAMES.length]}, ${titleForArea(area)}`;
    teachers.push({
      id: `teacher-${pad3(number)}`,
      name,
      niup: `GJ${2000 + number}`,
      gender: index % 2 === 0 ? 'Laki-laki' : 'Perempuan',
      area
    });
  }
  return teachers;
}

function buildStudents(classes) {
  const classSizes = classes.map((_, index) => (index < 4 ? 23 : 22));
  const legacyByClass = new Map();
  for (const row of LEGACY_STUDENTS) {
    if (!legacyByClass.has(row[4])) legacyByClass.set(row[4], []);
    legacyByClass.get(row[4]).push(row);
  }

  const students = [];
  let sequence = LEGACY_STUDENTS.length;
  for (let classIndex = 0; classIndex < classes.length; classIndex += 1) {
    const className = classes[classIndex];
    const legacy = legacyByClass.get(className) || [];
    for (const [id, name, niup, gender, klass, status] of legacy) {
      students.push({
        id,
        name,
        niup,
        nisn: `00${String(6999999 + Number(id.slice(4))).padStart(8, '0')}`,
        gender,
        class: klass,
        status,
        tgl_lahir: klass.startsWith('X ') ? '2010-07-14' : klass.startsWith('XI ') ? '2009-07-14' : '2008-07-14',
        tmp_lahir: 'Jember'
      });
    }

    while ((legacyByClass.get(className) || []).length + (students.filter((s) => s.class === className).length - legacy.length) < classSizes[classIndex]) {
      sequence += 1;
      const index = sequence - 1;
      const level = className.slice(0, className.indexOf(' '));
      const year = level === 'X' ? 2010 : level === 'XI' ? 2009 : 2008;
      const gender = index % 2 === 0 ? 'Laki-laki' : 'Perempuan';
      const first = FIRST_NAMES[index % FIRST_NAMES.length];
      const last = LAST_NAMES[(index * 3) % LAST_NAMES.length];
      students.push({
        id: `std-${pad3(sequence)}`,
        name: `${first} ${last}`,
        niup: `NJ2026${pad3(sequence)}`,
        nisn: `00${String(7000000 + sequence).padStart(8, '0')}`,
        gender,
        class: className,
        status: 'siswa aktif',
        tgl_lahir: `${year}-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
        tmp_lahir: CITIES[index % CITIES.length]
      });
    }
  }
  return students;
}

function buildUsers(teachers, students, classes) {
  const users = DEMO_USERS.map((user) => ({ ...user }));
  const teacherAccountIdByProfileId = {};

  for (const [index, user] of users.entries()) {
    if (user.teacher_id) teacherAccountIdByProfileId[user.teacher_id] = user.id;
    if (user.id === 'user-ortu') {
      users[index] = { ...user, student_id: null };
    }
  }

  for (let number = 6; number <= 95; number += 1) {
    const teacher = teachers[number - 1];
    const id = `user-teacher-${pad3(number)}`;
    teacherAccountIdByProfileId[teacher.id] = id;
    users.push({
      id,
      email: `guru${number - 2}@smk.id`,
      password: 'Password123',
      name: teacher.name,
      role: 'guru_mapel',
      roles: ['guru_mapel'],
      teacher_id: teacher.id
    });
  }

  const parentLinks = [
    { email: 'ortu@smk.id', studentId: 'std-001' },
    { email: 'ortu@smk.id', studentId: 'std-002' }
  ];

  for (let index = 1; index <= 18; index += 1) {
    const className = classes[index - 1];
    const classStudents = students.filter((student) => student.class === className);
    const email = `ortu${index}@smk.id`;
    users.push({
      id: `user-ortu-${index}`,
      email,
      password: 'Password123',
      name: PARENT_NAMES[index - 1],
      role: 'orang_tua',
      roles: ['orang_tua']
    });
    for (const student of classStudents.slice(2, 4)) {
      parentLinks.push({ email, studentId: student.id });
    }
  }

  return { users, parentLinks, teacherAccountIdByProfileId };
}

function buildSchoolData() {
  const classes = buildClasses();
  const teachers = buildTeachers();
  const students = buildStudents(classes);
  const { users, parentLinks, teacherAccountIdByProfileId } = buildUsers(teachers, students, classes);

  return {
    classes,
    majors: MAJORS,
    generalSubjects: GENERAL_SUBJECTS,
    students,
    teachers,
    users,
    parentLinks,
    legacyAssignments: LEGACY_ASSIGNMENTS.map(([teacherId, subject, className]) => ({
      teacherId,
      subject,
      class: className
    })),
    teacherNameById: Object.fromEntries(teachers.map((teacher) => [teacher.id, teacher.name])),
    teacherAccountIdByProfileId
  };
}

module.exports = {
  GENERAL_SUBJECTS,
  MAJORS,
  LEGACY_ASSIGNMENTS,
  buildSchoolData
};
