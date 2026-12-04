// Penugasan guru dan jadwal mingguan tanpa bentrok.
// Pola residu 13 mapel: kelas c pada slot s memakai mapel (s + c) % 13, sehingga
// setiap grup residu punya slot yang saling lepas dan guru bisa dibagi tanpa tabrakan.
const WEEKDAY_TIMES = [
  '08:00 - 08:45',
  '08:45 - 09:30',
  '09:45 - 10:30',
  '10:30 - 11:15',
  '11:30 - 12:15',
  '12:15 - 13:00',
  '13:00 - 13:45'
];
const WEEKEND_TIMES = ['10:00 - 10:45', '10:45 - 11:30', '11:30 - 12:15', '12:15 - 13:00', '13:00 - 13:45'];
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Sabtu', 'Minggu'];
const SLOT_COUNT = 38;

const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function majorOf(data, className) {
  return data.majors.find((major) => className.endsWith(` ${major.code} 1`));
}

function subjectsOf(data, className) {
  const major = majorOf(data, className);
  return [...data.generalSubjects, ...major.subjects];
}

function areaOfSubject(data, subject) {
  if (data.generalSubjects.includes(subject)) return 'general';
  const major = data.majors.find((item) => item.subjects.includes(subject));
  if (!major) throw new Error(`Mapel tanpa jurusan: ${subject}`);
  return major.code;
}

function buildSlots() {
  const slots = [];
  for (const day of DAYS.slice(0, 4)) {
    for (const time of WEEKDAY_TIMES) slots.push({ day, time });
  }
  for (const day of DAYS.slice(4)) {
    for (const time of WEEKEND_TIMES) slots.push({ day, time });
  }
  return slots;
}

function buildSchedulePlan(data) {
  const classCount = data.classes.length;
  const subjectLists = data.classes.map((className) => subjectsOf(data, className));
  const pools = new Map();
  for (const teacher of data.teachers) {
    if (!pools.has(teacher.area)) pools.set(teacher.area, []);
    pools.get(teacher.area).push(teacher.id);
  }

  const legacyByKey = new Map(
    data.legacyAssignments.map((assignment) => [`${assignment.class}|${assignment.subject}`, assignment.teacherId])
  );
  const assignmentCount = new Map(data.teachers.map((teacher) => [teacher.id, 0]));
  const reservedByResidue = Array.from({ length: 13 }, () => new Set());

  for (const [key, teacherId] of legacyByKey) {
    const [className, subject] = key.split('|');
    const classIndex = data.classes.indexOf(className);
    const subjectIndex = subjectLists[classIndex].indexOf(subject);
    if (classIndex < 0 || subjectIndex < 0) throw new Error(`Penugasan lama tidak dikenal: ${key}`);
    const residue = (subjectIndex - classIndex + 13) % 13;
    reservedByResidue[residue].add(teacherId);
    assignmentCount.set(teacherId, (assignmentCount.get(teacherId) || 0) + 1);
  }

  const cursorByArea = new Map();
  const assignments = [];
  const usedByResidue = Array.from({ length: 13 }, () => new Set());

  for (let residue = 0; residue < 13; residue += 1) {
    for (let classIndex = 0; classIndex < classCount; classIndex += 1) {
      const className = data.classes[classIndex];
      const subject = subjectLists[classIndex][(residue + classIndex) % 13];
      const key = `${className}|${subject}`;
      const forced = legacyByKey.get(key);
      let teacherId = forced;

      if (teacherId) {
        if (usedByResidue[residue].has(teacherId)) throw new Error(`Guru lama bentrok di residu ${residue}: ${key}`);
      } else {
        const area = areaOfSubject(data, subject);
        const pool = pools.get(area) || [];
        let cursor = cursorByArea.get(area) || 0;
        for (let step = 0; step < pool.length; step += 1) {
          const candidate = pool[(cursor + step) % pool.length];
          if (usedByResidue[residue].has(candidate)) continue;
          if (reservedByResidue[residue].has(candidate)) continue;
          if ((assignmentCount.get(candidate) || 0) >= 4) continue;
          teacherId = candidate;
          cursorByArea.set(area, (cursor + step + 1) % pool.length);
          break;
        }
        if (!teacherId) throw new Error(`Tidak ada guru untuk ${key}`);
        assignmentCount.set(teacherId, (assignmentCount.get(teacherId) || 0) + 1);
      }

      usedByResidue[residue].add(teacherId);
      assignments.push({
        id: `assign-${slug(teacherId)}-${slug(subject)}-${slug(className)}`,
        teacherId,
        teacherUserId: data.teacherAccountIdByProfileId[teacherId],
        subject,
        class: className
      });
    }
  }

  const ownerByKey = new Map(assignments.map((assignment) => [`${assignment.class}|${assignment.subject}`, assignment]));
  const slots = buildSlots();
  if (slots.length !== SLOT_COUNT) throw new Error(`Slot jadwal harus ${SLOT_COUNT}, dapat ${slots.length}`);

  const schedules = [];
  let sequence = 0;
  for (let slotIndex = 0; slotIndex < slots.length; slotIndex += 1) {
    const { day, time } = slots[slotIndex];
    for (let classIndex = 0; classIndex < classCount; classIndex += 1) {
      const className = data.classes[classIndex];
      const major = majorOf(data, className);
      const subject = subjectLists[classIndex][(slotIndex + classIndex) % 13];
      const assignment = ownerByKey.get(`${className}|${subject}`);
      if (!assignment) throw new Error(`Jadwal tanpa penugasan: ${className} ${subject}`);
      sequence += 1;
      schedules.push({
        id: `sched-${String(sequence).padStart(4, '0')}`,
        class: className,
        time,
        subject,
        teacher: data.teacherNameById[assignment.teacherId],
        teacherId: assignment.teacherId,
        teacherUserId: assignment.teacherUserId,
        room: data.generalSubjects.includes(subject) ? `R-${101 + classIndex}` : major.room,
        day
      });
    }
  }

  const teacherSubjects = {};
  const teacherClasses = {};
  for (const assignment of assignments) {
    if (!teacherSubjects[assignment.teacherId]) teacherSubjects[assignment.teacherId] = [];
    if (!teacherClasses[assignment.teacherId]) teacherClasses[assignment.teacherId] = [];
    if (!teacherSubjects[assignment.teacherId].includes(assignment.subject)) {
      teacherSubjects[assignment.teacherId].push(assignment.subject);
    }
    if (!teacherClasses[assignment.teacherId].includes(assignment.class)) {
      teacherClasses[assignment.teacherId].push(assignment.class);
    }
  }

  return { assignments, schedules, teacherSubjects, teacherClasses };
}

module.exports = { buildSchedulePlan, WEEKDAY_TIMES, WEEKEND_TIMES };
