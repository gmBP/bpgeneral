const base = require('../gas');
const { createGoogle } = require('../google');

function createApp(opts) {
  const app = base.createApp({ system: 'car', ...opts });
  /** แก้คำขอผ่านคำสั่งเจ้าหน้าที่ เหมือนกดบันทึกในหน้าเว็บ */
  app.save = (token, no, changes) => app.run('staffSave', token, no, { ...app.run('staffLoad', token).requests.find((r) => r.no === no), ...changes });
  app.submit = (input) => app.run('submitRequest', app.user(input.email), input);
  return app;
}
const { Book } = createGoogle({ crypto: {} });
const booking = (extra) => ({
  email: 'teacher@bp-school.ac.th', name: 'ครู ทดสอบ', position: 'ครู', department: 'ภาษาไทย', phone: '081 000 0000',
  destination: 'ศูนย์ประชุม', purpose: 'ประชุม', startDate: '2026-12-28', startTime: '08:00', endDate: '2026-12-28', endTime: '16:00',
  trip: 'ไป-กลับ', teachers: '2', students: '10', controller: 'ครู ทดสอบ', vehicleType: 'รถตู้', needDriver: 'ต้องการ', policy: true, ...extra,
});

module.exports = { createApp, booking, Book };
