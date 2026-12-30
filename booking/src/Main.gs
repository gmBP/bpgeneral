// ระบบหลังบ้านของระบบจองห้องและขอใช้รถ: หน้าเว็บอยู่บน GitHub Pages (โฟลเดอร์ docs/) และเรียกเข้ามาทาง doPost
//
// ลิงก์นี้เปิดสาธารณะ ใครก็เรียกได้ ทุกคำสั่งจึงต้องตรวจข้อมูลและสิทธิ์เอง
// คำสั่งของแต่ละระบบขึ้นต้นด้วย room. หรือ car. ส่วนคำสั่งที่ไม่มีคำนำหน้าใช้ร่วมกันทั้งสองระบบ
//
// tools/bundle.js ห่อ src/room และ src/car ไว้ในฟังก์ชันของตัวเอง (Room, Car) ชื่อที่ซ้ำกันจึงไม่ชนกัน
// แต่ละระบบใช้ชีตและโฟลเดอร์ของตัวเอง ส่วนรหัสลับ รหัสผ่าน และการเข้าใช้งานใช้ร่วมกัน

const HOME_URL = 'https://gmbp.github.io/bpgeneral/booking/'; // ที่อยู่หน้าเว็บ ใช้ในลิงก์ทางอีเมล
const SYSTEM_NAME = 'ระบบจองห้องและขอใช้รถ';
const SCHOOL_DOMAIN = 'bp-school.ac.th';

const systems_ = () => ({ room: Room, car: Car });

function sharedActions_() {
  return {
    // ทุกคน
    userRequestCode: userRequestCode_, userVerifyCode: userVerifyCode_,
    // ผู้ที่ยืนยันอีเมลแล้ว
    home: home_,
    // เจ้าหน้าที่
    staffSignIn: staffSignIn_, staffRequestCode: staffRequestCode_, staffVerifyCode: staffVerifyCode_,
    staffChangePassword: staffChangePassword_, staffSetPassword: staffSetPassword_, staffHome: staffHome_,
  };
}

function findAction_(name) {
  const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
  const [system, action, more] = String(name).split('.');
  const list = action === undefined ? sharedActions_() : more === undefined && own(systems_(), system) ? systems_()[system].actions() : {};
  const fn = own(list, action === undefined ? system : action);
  if (!fn) throw userError_('ไม่รู้จักคำสั่งนี้');
  return fn;
}

function doGet() { return ContentService.createTextOutput(SYSTEM_NAME + ': ' + HOME_URL); }

function doPost(e) {
  let out;
  try {
    const call = JSON.parse(e.postData.contents);
    out = { data: findAction_(call.action).apply(null, call.args) };
  } catch (err) {
    if (!err.forUser) console.error(err.stack || err);
    out = { error: err.forUser ? err.message : 'ระบบขัดข้อง กรุณาลองใหม่หรือติดต่อเจ้าหน้าที่', signIn: !!err.signIn };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** ข้อผิดพลาดที่แสดงให้ผู้ใช้เห็นได้ ส่วนข้อผิดพลาดอื่นเก็บไว้ใน log เท่านั้น */
function userError_(message) { return Object.assign(new Error(message), { forUser: true }); }

/**
 * รันครั้งเดียวจากหน้าแก้ไข Apps Script รันซ้ำได้ ข้อมูลเดิมไม่หาย
 * ถ้าใส่ ROOM_SHEET_ID หรือ CAR_SHEET_ID ใน Script Properties ไว้ก่อน จะใช้ชีตนั้น ถ้าไม่ใส่จะสร้างชีตใหม่
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  Room.setup();
  Car.setup();
}

/** ตัวตั้งเวลาเรียกชื่อนี้ทุกวันราว 15.00 น. */
function remindTomorrow() { Room.remindTomorrow(); }

/** Script Properties ที่แต่ละระบบเห็น: ชีตและโฟลเดอร์แยกกัน ที่เหลือใช้ร่วมกัน */
function propertiesFor_(prefix) {
  const name = (key) => (key === 'SHEET_ID' || key === 'FOLDER_ID' ? prefix + key : key);
  const props = () => PropertiesService.getScriptProperties();
  return { getScriptProperties: () => ({
    getProperty: (key) => props().getProperty(name(key)),
    setProperty: (key, value) => props().setProperty(name(key), value),
    deleteProperty: (key) => props().deleteProperty(name(key)),
  }) };
}

/** หน้าแรก: สถานะห้องและรถวันนี้ กับคำขอของฉันจากทั้งสองระบบ ในการเรียกครั้งเดียว */
function home_(token) {
  requireUser_(token);
  return each_((system) => system.home(token));
}

/** ระบบหนึ่งขัดข้อง (เช่น หัวคอลัมน์ในชีตถูกแก้) อีกระบบต้องยังใช้ได้ */
function each_(work) {
  const systems = systems_();
  return Object.keys(systems).reduce((o, key) => {
    try {
      o[key] = work(systems[key], key);
    } catch (err) {
      if (!err.forUser) console.error(err.stack || err);
      o[key] = { error: err.forUser ? err.message : 'โหลดข้อมูลส่วนนี้ไม่ได้ กรุณาลองใหม่' };
    }
    return o;
  }, {});
}

/** หน้าแรกของเจ้าหน้าที่: ระบบที่มีสิทธิ์ และจำนวนงานที่รออยู่ ระบบที่ไม่มีสิทธิ์เป็น null */
function staffHome_(token) {
  const email = staffSession_(token);
  const mine = password_(email);
  return Object.assign({ email: email, password: mine ? (mine.given ? 'given' : 'own') : 'none' },
    each_((system) => (system.isStaff(email) ? system.staffHome(token) : null)));
}
