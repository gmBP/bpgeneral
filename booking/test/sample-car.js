// ข้อมูลตัวอย่างของระบบขอใช้รถสำหรับหน้าทดลอง ชื่อ ทะเบียน และอีเมลทั้งหมดสมมติขึ้น
const CAR_STAFF = 'car@bp-school.ac.th';

/** app = { now, run(action, ...args) } token(email) = token ของผู้ขอที่ยืนยันอีเมลแล้ว */
function seedCar(app, ownerToken, token) {
  const real = Date.now();
  const DAY = 86400000;
  const iso = (ms) => new Date(ms + 7 * 3600000).toISOString().slice(0, 10);
  const run = (...a) => app.run(...a);
  const load = () => run('staffLoad', ownerToken);
  const table = (key, rows) => run('staffSaveTable', ownerToken, key, load().tables[key], rows);
  table('vehicles', [['นข 1001', 'รถตู้', 'Commuter', '12', 'ใช้'], ['นข 1002', 'รถตู้', 'Commuter', '12', 'ใช้'], ['กข 2001', 'Mu-7', 'Isuzu', '7', 'ใช้'], ['80-3001', 'รถ 6 ล้อ', 'Hino', '35', 'ใช้'], ['บว 4001', 'รถกระบะ', 'D-Max', '4', 'ใช้']]);
  table('drivers', [['นายขับดี ตัวอย่าง', 'ใช้'], ['นายปลอดภัย ตัวอย่าง', 'ใช้']]);
  table('approvers', [['หัวหน้างานยานพาหนะ', 'นายยานยนต์ ตัวอย่าง', 'หัวหน้างานยานพาหนะ', 'ใช้', ''], ['รองผู้อำนวยการ', 'นางสาวสมหญิง ตัวอย่าง', 'รองผู้อำนวยการกลุ่มบริหารทั่วไป', 'ใช้', ''], ['ผู้อำนวยการ', 'นายสมชาย ตัวอย่าง', 'ผู้อำนวยการโรงเรียน', 'ใช้', '']]);
  table('staff', [...load().tables.staff, [CAR_STAFF, 'ยานพาหนะ ตัวอย่าง', 'แก้ไข']]);

  const PEOPLE = [['นางสาวสมใจ ตัวอย่าง', 'กลุ่มสาระการเรียนรู้ภาษาไทย', 'teacher@bp-school.ac.th'], ['นายสมหมาย สมมติ', 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี', 'teacher2@bp-school.ac.th']];
  const tokens = PEOPLE.map((p) => token(p[2]));
  /** level = สถานะสุดท้าย plan = { vehicle, driver } */
  const send = (who, day, startTime, endTime, destination, purpose, level, vehicle, driver, vehicleType = 'รถตู้') => {
    const date = iso(real + day * DAY);
    app.now = real - 2 * DAY + (day < -2 ? day * DAY : 0);
    const { no } = run('submitRequest', tokens[who], { name: PEOPLE[who][0], position: 'ครู', department: PEOPLE[who][1], phone: '080 000 0000', destination, purpose, startDate: date, startTime, endDate: date, endTime,
      trip: 'ไป-กลับ', teachers: '2', students: '8', controller: PEOPLE[who][0], vehicleType, needDriver: 'ต้องการ', policy: true });
    if (level) {
      const r = load().requests.find((x) => x.no === no);
      const done = level === 'เสร็จสิ้น' ? { mileageOut: '45200', mileageIn: '45264' } : {};
      run('staffSave', ownerToken, no, { ...r, ...done, status: level, vehicle, driver, opinion: 'ทั้งรับและส่ง', staffNote: '' });
    }
  };
  const [A, B] = ['นายขับดี ตัวอย่าง', 'นายปลอดภัย ตัวอย่าง'];
  send(1, -6, '08:00', '15:00', 'สำนักงานเขตพื้นที่การศึกษา', 'ส่งเอกสารการประเมิน', 'เสร็จสิ้น', 'Mu-7 กข 2001', B, 'Mu-7');
  send(0, -4, '07:30', '16:00', 'พิพิธภัณฑ์วิทยาศาสตร์', 'พานักเรียนทัศนศึกษา', 'เสร็จสิ้น', 'รถตู้ นข 1001', A);
  send(1, 0, '06:00', '20:00', 'ศูนย์ประชุมจังหวัด', 'ประชุมครูวิทยาศาสตร์', 'อนุมัติแล้ว รอเดินทาง', 'รถตู้ นข 1002', B);
  send(0, 2, '07:00', '17:00', 'มหาวิทยาลัยตัวอย่าง', 'พานักเรียนแข่งขันทักษะภาษาไทย', 'อนุมัติแล้ว รอเดินทาง', 'รถตู้ นข 1001', A);
  send(0, 5, '08:00', '12:00', 'ห้องสมุดประชาชน', 'รับหนังสือบริจาค', '', '', '', 'รถกระบะ');
  send(1, 6, '08:30', '16:30', 'โรงเรียนเครือข่าย', 'อบรมเชิงปฏิบัติการ', 'รอผู้อำนวยการ', 'รถตู้ นข 1002', B);
  app.now = null;
}

if (typeof module !== 'undefined') module.exports = { seedCar, CAR_STAFF };
