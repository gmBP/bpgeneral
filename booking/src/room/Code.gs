// ระบบจองห้อง: คำสั่งที่หน้าเว็บเรียกได้ และการตรวจข้อมูล การเข้าใช้งานอยู่ที่ src/Auth.gs
//
// คำสั่ง submitRequest/getMyRequests ต้องมี token ของครูที่ยืนยันอีเมลแล้ว
// คำสั่ง getDocument/getFile/sendScreen ต้องมีรหัสจากเครื่องที่ส่งคำขอหรือลิงก์ในอีเมล คำสั่ง staff* ต้องมี token ของเจ้าหน้าที่

function actions() {
  return {
    getBoard: getBoard_, getPhotos: getPhotos_,
    submitRequest: submitRequest_, getMyRequests: getMyRequests_,
    getDocument: getDocument_, getFile: getFile_, sendScreen: sendScreen_,
    staffLoad: staffLoad_, staffBook: staffBook_, staffCheck: staffCheck_, staffDecide: staffDecide_, staffUndo: staffUndo_,
    staffEdit: staffEdit_, staffCancel: staffCancel_, staffReady: staffReady_, staffFile: staffFile_, staffScreen: staffScreen_,
    staffSaveRoom: staffSaveRoom_, staffSavePhoto: staffSavePhoto_, staffSaveItem: staffSaveItem_,
    staffSaveStaff: staffSaveStaff_, staffSaveSettings: staffSaveSettings_,
  };
}

const staffRow_ = (email) => read_('staff').find((x) => x.email.toLowerCase() === email);
const isStaff = (email) => !!staffRow_(email);

/** คืน { email, name, role } roles = สิทธิ์ที่ทำรายการนี้ได้ */
function requireStaff_(token, roles) {
  const email = staffSession_(token);
  const row = staffRow_(email);
  if (!row) throw userError_('บัญชีนี้ไม่มีสิทธิ์ในระบบจองห้อง');
  // สิทธิ์ที่พิมพ์ผิดในชีตให้ถือเป็นดูอย่างเดียว
  const me = { email: email, name: row.name || email.split('@')[0], role: ROLES.indexOf(row.role) < 0 ? ROLE.VIEWER : row.role };
  if (roles && roles.indexOf(me.role) < 0) throw userError_(me.role === ROLE.VIEWER ? 'บัญชีนี้ดูได้อย่างเดียว' : 'รายการนี้ทำได้เฉพาะ' + roles.map((x) => (x === ROLE.BUILDING ? 'เจ้าหน้าที่ผู้ตรวจ' : x)).join('หรือ'));
  return me;
}

/** ดูแลงานของส่วนนี้: จัดการอุปกรณ์ เตรียมงาน และรับแจ้งเตือน */
const worksOn_ = (me, section) => CHECKERS.indexOf(me.role) >= 0 || (section === 'av' && me.role === ROLE.AV);
const recorderRoles_ = () => (settings_().recorders === RECORDERS[1] ? [ROLE.FULL] : [ROLE.BUILDING, ROLE.FULL]);

/** ส่วนของห้องในหน้าแรก */
function home(token) {
  const today = today_();
  const board = getBoard_(today, today);
  return {
    announcement: board.announcement,
    rooms: board.rooms.filter((r) => r.active !== INACTIVE).map((r) => ({ id: r.id, name: r.name, openFrom: r.openFrom, openTo: r.openTo })),
    bookings: board.bookings, closures: board.closures, requests: getMyRequests_('', token),
  };
}

/** ส่วนของห้องในหน้าแรกของเจ้าหน้าที่ */
function staffHome(token) {
  const me = requireStaff_(token);
  const today = today_();
  const requests = read_('requests');
  return {
    role: me.role, name: me.name,
    waiting: requests.filter((r) => (r.status === STATUS.CHECK || r.status === STATUS.WAIT) && r.date + ' ' + r.endTime > now_()).length,
    today: requests.filter((r) => r.status === STATUS.APPROVED && r.date === today).length,
  };
}

// ---------- ตรวจข้อมูลที่รับเข้ามา ใช้ร่วมกันทุกไฟล์ ----------

function text_(value, label, max, required) {
  const s = String(value === undefined || value === null ? '' : value).replace(/\s+/g, ' ').trim();
  if (required && !s) throw userError_('กรุณากรอก' + label);
  if (s.length > max) throw userError_(label + 'ยาวเกิน ' + max + ' ตัวอักษร');
  return s;
}

function oneOf_(value, list, label) {
  if (list.indexOf(value) < 0) throw userError_('กรุณาเลือก' + label);
  return value;
}

function whole_(value, label, min, max) {
  const n = Number(value);
  if (value === '' || value === null || !Number.isInteger(n) || n < min || n > max) throw userError_(label + 'ต้องเป็นตัวเลข ' + min + '-' + max);
  return n;
}

function metres_(value, label, min, max) {
  const n = Number(value);
  if (value === '' || value === null || !(n >= min && n <= max)) throw userError_(label + 'ต้องอยู่ระหว่าง ' + min + '-' + max + ' เมตร');
  return Math.round(n * 100) / 100;
}

function date_(value, label) {
  const s = String(value || '');
  const d = new Date(s + 'T00:00:00Z');
  if (!/^\d{4}-\d\d-\d\d$/.test(s) || isNaN(d) || d.toISOString().slice(0, 10) !== s) throw userError_('กรุณาระบุ' + label);
  return s;
}

function time_(value, label) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw userError_('กรุณาระบุ' + label);
  return String(value);
}
