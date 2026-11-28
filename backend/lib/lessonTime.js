const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const todayISO = () => new Date().toISOString().slice(0, 10);

const dayName = (iso) => DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];

// Jam jadwal disimpan sebagai rentang teks, mis. "07:00 - 08:30".
const parseTimeRange = (text) => {
  const match = String(text || '').match(/(\d{1,2}):(\d{2})\s*[-\u2013]\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const startMin = Number(match[1]) * 60 + Number(match[2]);
  const endMin = Number(match[3]) * 60 + Number(match[4]);
  return endMin > startMin ? { startMin, endMin } : null;
};

const windowOf = (date, time) => {
  const range = parseTimeRange(time);
  if (!range) return null;
  const [year, month, day] = String(date).split('-').map(Number);
  const base = [year || 1970, (month || 1) - 1, day || 1];
  return {
    startAt: new Date(...base, 0, range.startMin).toISOString(),
    endAt: new Date(...base, 0, range.endMin).toISOString()
  };
};

module.exports = { DAYS, todayISO, dayName, parseTimeRange, windowOf };
