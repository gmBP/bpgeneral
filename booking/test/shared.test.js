// การเข้าใช้งานร่วม: เข้าครั้งเดียวใช้ได้ทั้งสองระบบ แต่สิทธิ์และข้อมูลยังแยกกัน
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./gas');
const room = require('./room/gas').booking;
const car = require('./car/gas').booking;

const ME = 'teacher@bp-school.ac.th';
const HELPER = 'helper@bp-school.ac.th';
const key = (c) => c.repeat(64);
const verify = (app, email) => app.run('userVerifyCode', app.run('userRequestCode', email), app.code()).token;
const addCar = (app, token, email, role = 'แก้ไข') => { const seen = app.run('car.staffLoad', token).tables.staff; app.run('car.staffSaveTable', token, 'staff', seen, [...seen, [email, 'ผู้ช่วย', role]]); };
const addRoom = (app, token, email, role) => { const seen = app.run('room.staffLoad', token).staff.map(({ hasPassword, ...x }) => x); app.run('room.staffSaveStaff', token, { seen, rows: [...seen, { email, name: 'ผู้ช่วย', role }] }); };

test('ครูยืนยันอีเมลครั้งเดียว ส่งคำขอได้ทั้งห้องและรถ และเห็นคำขอของตัวเองจากทั้งสองระบบ', () => {
  const app = createApp();
  const token = verify(app, ME);
  assert.equal(app.mail.length, 1, 'ส่งรหัสครั้งเดียว');
  const a = app.run('room.submitRequest', room(), token).no;
  const b = app.run('car.submitRequest', token, car()).no;
  app.run('car.submitRequest', app.user('other@bp-school.ac.th'), car({ destination: 'ที่อื่น' }));
  const home = app.run('home', token);
  assert.deepEqual([home.room.requests.map((r) => r.no), home.car.requests.map((r) => r.no)], [[a], [b]]);
  assert.ok(home.room.rooms.length && Array.isArray(home.car.fleet));
  assert.throws(() => app.run('home', 'x'), { signIn: true });
});

test('ข้อมูลของสองระบบอยู่คนละชีตและคนละโฟลเดอร์ เลขที่ไม่ปนกัน', () => {
  const app = createApp();
  assert.notEqual(app.props.ROOM_SHEET_ID, app.props.CAR_SHEET_ID);
  assert.ok(app.props.ROOM_FOLDER_ID && app.props.CAR_FOLDER_ID && !app.props.SHEET_ID);
  app.run('room.submitRequest', room(), app.user());
  assert.equal(app.sheet('คำขอ', 'room').getLastRow(), 2);
  assert.equal(app.sheet('คำขอ', 'car').getLastRow(), 1);
});

test('ใช้ชีตเดิมของทั้งสองระบบได้ ข้อมูลเดิมอยู่ครบ', () => {
  const old = createApp();
  old.run('room.submitRequest', room(), old.user());
  old.run('car.submitRequest', old.user(), car());
  const count = (of) => old.sheet('คำขอ', of).getLastRow();
  const app = createApp({ props: { ROOM_SHEET_ID: 'oldRoom', CAR_SHEET_ID: 'oldCar', ROOM_FOLDER_ID: 'folder', CAR_FOLDER_ID: 'folder' }, books: { oldRoom: old.books.room, oldCar: old.books.car } });
  assert.deepEqual(app.run('home', app.user()).room.requests.length, 1);
  assert.equal(app.run('car.submitRequest', app.user(), car()).no, 'บท.04/002/2570', 'เลขที่นับต่อจากของเดิม');
  assert.equal(count('car'), 3);
  assert.equal(app.books.room, undefined, 'ไม่สร้างชีตใหม่');
});

test('เจ้าหน้าที่เข้าครั้งเดียว ใช้ได้เฉพาะระบบที่มีสิทธิ์', () => {
  const app = createApp();
  const owner = app.signIn();
  addCar(app, owner, HELPER);
  const helper = app.signIn(HELPER, key('b'));
  const home = app.run('staffHome', helper);
  assert.equal(home.room, null);
  assert.equal(home.car.role, 'แก้ไข');
  app.run('car.staffLoad', helper);
  assert.throws(() => app.run('room.staffLoad', helper), (e) => /ไม่มีสิทธิ์ในระบบจองห้อง/.test(e.message) && !e.signIn);
  const both = app.run('staffHome', owner);
  assert.ok(both.room.role && both.car.role);
  assert.throws(() => app.run('staffHome', app.user()), { signIn: true }, 'token ครูใช้แทนไม่ได้');
  addRoom(app, owner, HELPER, 'ผู้บริหาร');
  app.run('room.staffLoad', helper);
  assert.throws(() => app.run('room.staffCancel', helper, 'x', {}), /ดูได้อย่างเดียว/);
});

test('นำออกจากระบบเดียวไม่กระทบอีกระบบ นำออกจากทั้งคู่แล้วรหัสผ่านหายไป', () => {
  const app = createApp();
  const owner = app.signIn();
  addCar(app, owner, HELPER);
  addRoom(app, owner, HELPER, 'โสตฯ');
  const helper = app.signIn(HELPER, key('b'));
  const seen = app.run('car.staffLoad', owner).tables.staff;
  app.run('car.staffSaveTable', owner, 'staff', seen, seen.filter((x) => x[0] !== HELPER));
  app.run('room.staffLoad', helper);
  assert.throws(() => app.run('car.staffLoad', helper), /ไม่มีสิทธิ์/);
  const staff = app.run('room.staffLoad', owner).staff.map(({ hasPassword, ...x }) => x);
  app.run('room.staffSaveStaff', owner, { seen: staff, rows: staff.filter((x) => x.email !== HELPER) });
  assert.throws(() => app.run('room.staffLoad', helper), { signIn: true });
  assert.equal(app.props['PASSWORD ' + HELPER], undefined);
});

test('ระบบหนึ่งขัดข้อง หน้าแรกยังแสดงอีกระบบ', () => {
  const app = createApp();
  app.sheet('คำขอ', 'car').rows[0].reverse();
  const home = app.run('home', app.user());
  assert.match(home.car.error, /หัวคอลัมน์/);
  assert.ok(home.room.rooms.length);
  assert.equal(app.run('staffHome', app.signIn()).room.waiting, 0);
});

test('คำสั่งที่ไม่ได้เปิดไว้เรียกไม่ได้', () => {
  const app = createApp();
  for (const a of ['setup', 'room.setup', 'car.log', 'room.isStaff', 'car.home', 'room.constructor', 'constructor', '__proto__.x', 'constructor.name', 'room.staffLoad.x', 'other.getBoard', '', 'staffLoad']) {
    assert.throws(() => app.run(a), /ไม่รู้จักคำสั่ง/, a);
  }
});

test('อีเมลแจ้งเตือนมีลิงก์ไปหน้าของระบบใหม่', () => {
  const app = createApp();
  app.run('room.submitRequest', room(), app.user());
  app.run('car.submitRequest', app.user(), car());
  const text = app.mail.map((m) => m.body).join('\n');
  assert.match(text, /\/booking\/room\//);
  assert.match(text, /\/booking\/car\//);
  assert.doesNotMatch(text, /RoomBPBK|CarBPBK/);
  app.context.remindTomorrow();
  assert.deepEqual(app.google.triggers, ['remindTomorrow']);
});

test('ล้างคำขอทดลอง: สำรองก่อน เลขที่เริ่มใหม่ ข้อมูลหลักและประวัติการแก้ข้อมูลหลักอยู่ครบ', () => {
  const app = createApp();
  const owner = app.signIn();
  addCar(app, owner, HELPER);
  addRoom(app, owner, HELPER, 'โสตฯ');
  const user = app.user();
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  for (let i = 0; i < 2; i++) { app.run('room.submitRequest', room({ date: '2027-01-1' + i }), user); app.run('car.submitRequest', user, car({ signature: png })); }
  const dump = (book) => Object.fromEntries(Object.entries(book.sheets).map(([n, s]) => [n, s.rows.filter((r) => r && r.some(Boolean)).map((r) => [...r])]));
  const before = { room: dump(app.books.room), car: dump(app.books.car) };

  app.google.copyDown = true;
  assert.throws(() => app.context.clearTrial(), /copy failed/);
  assert.deepEqual({ room: dump(app.books.room), car: dump(app.books.car) }, before, 'สำรองไม่ได้ต้องไม่ลบ');
  app.google.copyDown = false;
  app.context.clearTrial();

  for (const of of ['room', 'car']) {
    const after = dump(app.books[of]);
    assert.deepEqual(dump(app.books['copy ' + of]), before[of], 'ชุดสำรองครบ');
    assert.equal(before[of]['คำขอ'].length, 3);
    for (const name of Object.keys(before[of])) {
      const want = name === 'คำขอ' || name === 'ลายเซ็นผู้ขอ' ? before[of][name].slice(0, 1)
        : name === 'ประวัติ' ? before[of][name].filter((r, i) => !i || r[1].trim() === '-') : before[of][name];
      assert.deepEqual(after[name], want, of + ' ' + name);
    }
    assert.ok(after['ประวัติ'].length > 1);
  }
  assert.match(app.run('room.submitRequest', room(), user).no, /^001\//);
  assert.match(app.run('car.submitRequest', user, car()).no, /\/001\//);
});

test('ล้างคำขอไม่ได้ตั้งแต่วันเปิดใช้จริง และเรียกจากหน้าเว็บไม่ได้', () => {
  const app = createApp({ now: '2027-01-03T17:00:00Z' }); // เที่ยงคืนวันที่ 4 ม.ค. เวลาไทย
  app.run('room.submitRequest', room({ date: '2027-01-11' }), app.user());
  assert.throws(() => app.context.clearTrial(), /ถึงวันเปิดใช้จริงแล้ว/);
  assert.equal(app.sheet('คำขอ', 'room').getLastRow(), 2);
  for (const name of ['clearTrial', 'room.clearTrial', 'car.clearTrial']) assert.throws(() => app.run(name), /ไม่รู้จักคำสั่งนี้/);
});
