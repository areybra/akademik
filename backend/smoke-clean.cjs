// Removes rows created by smoke-roles.mjs and smoke-accounts.mjs.
const db = require('./database');
db.prepare("DELETE FROM students WHERE niup LIKE 'SMOKE-%'").run();
db.prepare("DELETE FROM ekskul WHERE nama = 'Smoke Ekskul'").run();
db.prepare("DELETE FROM teacher_assignments WHERE id LIKE 'assign-smoke-%'").run();
db.prepare("DELETE FROM users WHERE email LIKE 'smoke-%'").run();
db.prepare("DELETE FROM teachers WHERE niup LIKE 'SMOKE-GURU-%'").run();
console.log('cleaned');
