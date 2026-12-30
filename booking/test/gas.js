// โหลดโค้ดใน src/ ที่รวมแล้วมารันกับบริการ Google จำลอง โดยไม่ต้อง deploy
const vm = require('vm');
const nodeCrypto = require('crypto');
const { createGoogle } = require('./google');
const { bundle } = require('../tools/bundle');

const OWNER = 'owner@bp-school.ac.th';
const crypto = {
  uuid: () => nodeCrypto.randomUUID(),
  hmac: (text, key) => [...nodeCrypto.createHmac('sha256', key).update(text).digest()],
  encode: (bytes) => Buffer.from(bytes).toString('base64'),
  decode: (text) => [...Buffer.from(text, 'base64')],
};
const SHARED = ['home', 'userRequestCode', 'userVerifyCode', 'staffHome', 'staffSignIn', 'staffRequestCode', 'staffVerifyCode', 'staffChangePassword', 'staffSetPassword'];

/** system = 'room' หรือ 'car' เติมคำนำหน้าให้คำสั่งของระบบนั้น  now = เวลาคงที่ ถ้าเป็น null ใช้เวลาจริง  existing = ชีตที่มีอยู่แล้วของ system */
function createApp({ system, now = '2026-12-24T03:00:00Z', reverse = false, existing, props, books } = {}) {
  const app = { now: now && new Date(now).getTime() };
  const time = () => app.now || Date.now();
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(time()); }
    static now() { return time(); }
  }
  const google = createGoogle({ crypto, owner: OWNER, clock: { now: time, sleep: (ms) => { if (app.now) app.now += ms; } } });
  const context = vm.createContext({ Date: FakeDate, console: { log() {}, error: (e) => { app.lastError = e; } }, ...google.services });
  vm.runInContext(bundle({ reverse }), context, { filename: 'bundle.gs' });
  app.google = google.state;
  app.context = context;
  for (const k of ['mail', 'books', 'props', 'cache', 'files']) app[k] = google.state[k];
  Object.defineProperty(app, 'mailDown', { get: () => google.state.mailDown, set: (v) => { google.state.mailDown = v; } });
  if (existing) { app.books.mine = existing; app.props[system.toUpperCase() + '_SHEET_ID'] = 'mine'; }
  Object.assign(app.props, props);
  Object.assign(app.books, books);

  // เรียกเหมือนหน้าเว็บ: ส่งข้อความ JSON เข้า doPost แล้วอ่าน JSON กลับ
  app.post = (body) => JSON.parse(context.doPost({ postData: { contents: body } }).text);
  app.run = (action, ...args) => {
    const out = app.post(JSON.stringify({ action: system && action && !SHARED.includes(action) ? system + '.' + action : action, args }));
    if (out.error) throw Object.assign(new Error(out.error), { signIn: out.signIn });
    return out.data;
  };
  app.sheet = (name, of = system) => app.books[of].getSheetByName(name);
  app.code = () => app.mail.at(-1).body.match(/\d{8}/)[0];
  app.signIn = (email = OWNER, key = 'a'.repeat(64)) => app.run('staffVerifyCode', app.run('staffRequestCode', email), app.code(), key).token;
  /** token ของครูที่ยืนยันอีเมลแล้ว ใช้ในชุดทดสอบเพื่อไม่ต้องขอรหัสทุกครั้ง */
  app.user = (email = 'teacher@bp-school.ac.th') => { const expires = time() + 86400000; return [email, expires, context.sign_(['user', email, expires].join('|'))].join('|'); };
  context.setup();
  return app;
}
module.exports = { createApp, OWNER };
