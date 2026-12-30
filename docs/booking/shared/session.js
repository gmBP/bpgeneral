// การเข้าใช้งานที่ใช้ร่วมกันทุกหน้า: หน้าแรก ระบบจองห้อง และระบบขอใช้รถ
// ครูเข้าที่ index.html เจ้าหน้าที่เข้าที่ staff.html หน้าอื่นอ่านจากเครื่องนี้ ถ้ายังไม่เข้าจะส่งไปที่สองหน้านั้น
const Shared = (() => {
  const USER = 'bpbooking-user'; // { email, token, title, firstName, lastName, position, department, phone } token อยู่ได้ 180 วัน
  const STAFF = 'bpbooking-staff'; // { email, token, remember, systems }
  const SYSTEM = document.documentElement.dataset.system || ''; // 'room' 'car' หรือว่างในหน้าร่วม
  const HOME = SYSTEM ? '../' : './';
  const COMMON = ['staffSetPassword']; // คำสั่งร่วมที่หน้าของแต่ละระบบเรียกใช้

  // บางเบราว์เซอร์ปิดการเก็บข้อมูล (เช่น โหมดส่วนตัว)
  const read = (key, area) => { try { return JSON.parse(window[area].getItem(key)); } catch (e) { return null; } };
  const write = (key, value, area) => { try { if (value) window[area].setItem(key, JSON.stringify(value)); else window[area].removeItem(key); } catch (e) { /* จำไม่ได้ */ } };
  // token = อีเมล|หมดอายุ|ลายเซ็น ใกล้หมดอายุให้เข้าใหม่ตั้งแต่เปิดหน้า จะได้ไม่หลุดกลางฟอร์ม
  const lives = (token, spare) => Number(String(token).split('|')[1]) > Date.now() + spare;

  const user = () => {
    const u = read(USER, 'localStorage');
    if (!u) return null;
    return { ...u, name: u.title + u.firstName + ' ' + u.lastName, token: lives(u.token, 86400000) ? u.token : '' };
  };
  const setUser = (u) => {
    if (!u) return write(USER, null, 'localStorage');
    const { name, ...rest } = u;
    return write(USER, rest, 'localStorage');
  };
  // ปกติเก็บใน sessionStorage: ปิดแท็บแล้วต้องเข้าใหม่ ถ้าเลือกจำเครื่องนี้จะเก็บใน localStorage
  const staff = () => { const s = read(STAFF, 'sessionStorage') || read(STAFF, 'localStorage'); return s && lives(s.token, 0) ? s : null; };
  const setStaff = (s) => {
    write(STAFF, null, 'sessionStorage');
    write(STAFF, null, 'localStorage');
    if (s) write(STAFF, s, s.remember ? 'localStorage' : 'sessionStorage');
  };
  const query = (o) => { const q = new URLSearchParams(Object.entries(o).filter((x) => x[1])).toString(); return q ? '#' + q : ''; };

  /** แปลงรหัสผ่านก่อนส่ง เพื่อไม่ให้รหัสผ่านจริงออกจากเครื่อง และเดาย้อนกลับได้ยาก */
  async function passwordKey(email, password) {
    const bytes = (s) => new TextEncoder().encode(s);
    const base = await crypto.subtle.importKey('raw', bytes(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('bpbooking|' + email.trim().toLowerCase()), iterations: 600000 }, base, 256);
    return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  /** ข้อความผิดพลาดของรหัสผ่านใหม่ หรือค่าว่างถ้าใช้ได้ */
  const weak = (f) => (f.password.length < 8 || !/\p{L}/u.test(f.password) || !/\d/.test(f.password) ? 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัว และมีทั้งตัวอักษรกับตัวเลข'
    : f.confirm !== undefined && f.confirm !== f.password ? 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน' : '');

  return {
    SYSTEM, HOME, user, setUser, staff, setStaff, passwordKey, weak,
    /** ชื่อคำสั่งที่ส่งไประบบหลังบ้าน คำสั่งของแต่ละระบบมีคำนำหน้า room. หรือ car. */
    action: (name) => (SYSTEM && !COMMON.includes(name) ? SYSTEM + '.' + name : name),
    askUser: () => { location.href = HOME + 'index.html' + query({ go: SYSTEM }); },
    askStaff: (no) => { location.href = HOME + 'staff.html' + query({ go: SYSTEM, no }); },
    // รายการเลือกของข้อมูลผู้ขอ แก้ได้ที่นี่ที่เดียว ใช้ทั้งห้องและรถ ชีตเก็บเป็นข้อความธรรมดา
    LISTS: {
      title: ['นาย', 'นาง', 'นางสาว', 'ดร.', 'ผศ.'],
      position: ['ครู', 'ผู้บริหารสถานศึกษา', 'บุคลากรทางการศึกษา', 'เจ้าหน้าที่', 'นักศึกษาฝึกประสบการณ์'],
      department: [...['ภาษาไทย', 'คณิตศาสตร์', 'วิทยาศาสตร์และเทคโนโลยี', 'สังคมศึกษา ศาสนา และวัฒนธรรม', 'สุขศึกษาและพลศึกษา', 'ศิลปะ', 'การงานอาชีพ', 'ภาษาต่างประเทศ'].map((x) => 'กลุ่มสาระการเรียนรู้' + x),
        'กิจกรรมพัฒนาผู้เรียน', 'งานแนะแนว', 'กลุ่มบริหารงานวิชาการ', 'กลุ่มบริหารงบประมาณ', 'กลุ่มบริหารงานบุคคล', 'กลุ่มบริหารทั่วไป'],
    },
  };
})();
