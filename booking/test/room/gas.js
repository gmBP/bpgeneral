const base = require('../gas');

const createApp = (opts) => base.createApp({ system: 'room', ...opts });
const booking = (extra) => ({
  email: 'teacher@bp-school.ac.th', name: 'ครู ทดสอบ', position: 'ครู', department: 'ภาษาไทย', phone: '081 000 0000',
  title: 'ประชุมกลุ่มสาระ', kind: 'ประชุม', detail: '', roomId: 'R01', date: '2026-12-28', startTime: '09:00', endTime: '12:00',
  people: 40, setup: 'ห้องโล่ง', layout: null, items: [], screen: '', files: [], policy: true, ...extra,
});

module.exports = { createApp, booking, OWNER: base.OWNER };
