// หน้าเจ้าหน้าที่ร่วม: เข้าใช้งานครั้งเดียว แล้วไปงานห้องหรืองานรถตามสิทธิ์ และเปลี่ยนรหัสผ่าน

const link = new URLSearchParams(location.hash.slice(1));
const NAMES = { room: 'งานห้อง', car: 'งานรถ' };
const { passwordKey, weak } = Shared;
const password = (auto) => `type="password" autocomplete="${auto}" required`;
const REMEMBER = '<label class="check"><input type="checkbox" name="remember" value="yes"><span>จำไว้ในเครื่องนี้ 30 วัน (เฉพาะเครื่องส่วนตัว)</span></label>';
const RULE = '<p class="mut">อย่างน้อย 8 ตัว มีทั้งตัวอักษรและตัวเลข</p>';
let S; // ผลจาก staffHome
const role = (r) => ({ 'แก้ไข': 'เจ้าหน้าที่' }[r] || roleName(r));

function signedOut() {
  Shared.setStaff(null);
  S = null;
  show('#who', '');
  showPage('enter');
  const no = link.get('no');
  show('#enter', `<form class="card login"><img src="logo.png" alt=""><h1>เข้าใช้งานสำหรับเจ้าหน้าที่</h1>${no ? note('', 'เข้าใช้งานแล้วจะเปิดคำขอ ' + esc(no) + ' ให้ทันที') : ''}<p>เข้าครั้งเดียว ใช้ได้ทั้งงานห้องและงานรถตามสิทธิ์ของท่าน</p>
    ${field('อีเมลเจ้าหน้าที่', input('email', '', 'type="email" autocomplete="username" required'))}${field('รหัสผ่าน', input('password', '', password('current-password')))}${REMEMBER}
    <button class="btn main big">เข้าใช้งาน</button><button type="button" class="btn" data-code>ตั้งรหัสผ่านครั้งแรก หรือลืมรหัสผ่าน</button><p class="mut">ใช้ได้เฉพาะอีเมลที่ผู้ดูแลเพิ่มในรายชื่อเจ้าหน้าที่แล้ว</p><a href="index.html">กลับไปหน้าจองห้องและขอใช้รถ</a></form>`);
  const form = $('#enter form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    saving(['กำลังตรวจรหัสผ่าน', 'กำลังเปิดข้อมูล'], 'เข้าใช้งานไม่สำเร็จ', async () => {
      await keep(await call('staffSignIn', f.email, await passwordKey(f.email, f.password), f.remember === 'yes'), f.remember === 'yes');
      return { title: 'เข้าใช้งานแล้ว', label: 'เริ่มใช้งาน', go: enter };
    });
  };
  $('[data-code]', form).onclick = () => {
    const email = form.elements.email;
    if (!email.reportValidity()) return;
    let challenge;
    saving(['กำลังส่งรหัสไปที่อีเมล'], 'ส่งรหัสไม่สำเร็จ', async () => {
      challenge = await call('staffRequestCode', email.value);
      return { title: 'ส่งรหัสแล้ว', text: 'เปิดอีเมล ' + email.value + '\nรหัสใช้ได้ 10 นาที', label: 'กรอกรหัส', go: () => verify(email.value, challenge) };
    });
  };
}
window.signedOut = signedOut;

function verify(email, challenge) {
  show('#enter', `<form class="card login"><h1>ตั้งรหัสผ่าน</h1><p>กรอกรหัส 8 หลักที่ส่งไปที่ ${esc(email)} แล้วตั้งรหัสผ่านสำหรับใช้ครั้งต่อไป</p>
    ${field('รหัส 8 หลักจากอีเมล', input('code', '', 'inputmode="numeric" autocomplete="one-time-code" pattern="\\s*[0-9]{8}\\s*" title="ตัวเลข 8 หลัก" required'))}
    ${field('รหัสผ่านใหม่', input('password', '', password('new-password')))}${field('รหัสผ่านใหม่อีกครั้ง', input('confirm', '', password('new-password')))}${RULE}${REMEMBER}
    <button class="btn main big">ตั้งรหัสผ่านและเข้าใช้งาน</button><button type="button" class="btn" data-back>ใช้อีเมลอื่นหรือขอรหัสใหม่</button></form>`);
  const form = $('#enter form');
  $('[data-back]', form).onclick = signedOut;
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    saving(['กำลังตรวจรหัส', 'กำลังตั้งรหัสผ่าน'], 'ตั้งรหัสผ่านไม่สำเร็จ', async () => {
      if (weak(f)) throw new Error(weak(f));
      await keep(await call('staffVerifyCode', challenge, f.code.trim(), await passwordKey(email, f.password), f.remember === 'yes'), f.remember === 'yes');
      return { title: 'ตั้งรหัสผ่านแล้ว', label: 'เริ่มใช้งาน', go: enter };
    });
  };
}
/** จำการเข้าใช้งาน พร้อมระบบที่มีสิทธิ์ ให้แถบด้านบนของแต่ละระบบแสดงถูกต้อง */
async function keep(session, remember) {
  S = await call('staffHome', session.token);
  Shared.setStaff({ ...session, remember, systems: Object.keys(NAMES).filter((k) => S[k]) });
}

function enter() {
  const mine = Object.keys(NAMES).filter((k) => S[k]);
  const go = link.get('go');
  const no = link.get('no');
  if (S.password === 'given') { home(); changePassword(true); return; }
  if (location.hash === '#password') { home(); changePassword(); return; }
  if (mine.includes(go)) { location.replace(go + '/staff.html' + (no ? '#no=' + encodeURIComponent(no) : '')); return; }
  home();
}
function home() {
  const named = Object.keys(NAMES).map((k) => S[k]).find((x) => x && x.name);
  drawWho(named ? named.name : S.email, 'เจ้าหน้าที่', ['<button type="button" data-me="password">เปลี่ยนรหัสผ่าน</button>', '<a href="index.html">หน้าสำหรับครู</a>', '<button type="button" data-me="out">ออกจากระบบ</button>']);
  $('[data-me=password]').onclick = () => changePassword();
  $('[data-me=out]').onclick = signedOut;
  showPage('home');
  $('#hello').textContent = 'งานของเจ้าหน้าที่';
  $('#todayName').textContent = dayLong(today());
  show('#home', `<div class="gate">${Object.entries(NAMES).filter(([k]) => S[k]).map(([k, name]) => {
    const x = S[k];
    if (x.error) return `<div class="card"><h2>${name}</h2>${note('no', esc(x.error))}</div>`;
    return `<div class="card"><div class="split"><h2>${name}</h2><span class="kind ${k}">${esc(role(x.role))}</span></div>
      <div class="row"><div><b class="big-n">${x.waiting}</b><p>คำขอรอดำเนินการ</p></div><div><b class="big-n">${x.today}</b><p>${k === 'room' ? 'ใช้ห้องวันนี้' : 'เดินทางวันนี้'}</p></div></div>
      <a class="btn main" href="${k}/staff.html">เปิด${name}</a></div>`;
  }).join('')}</div>`);
}
async function changePassword(first) {
  const f = await ask(first ? 'ตั้งรหัสผ่านของท่านเอง' : 'เปลี่ยนรหัสผ่าน', `${first ? '<p>ผู้ดูแลระบบตั้งรหัสผ่านชั่วคราวให้ กรุณาเปลี่ยนเป็นรหัสที่ท่านรู้คนเดียว</p>' : ''}<p class="mut">ใช้รหัสเดียวกันทั้งงานห้องและงานรถ</p>${field('รหัสผ่านปัจจุบัน', input('current', '', password('current-password')))}
    ${field('รหัสผ่านใหม่', input('password', '', password('new-password')))}${field('รหัสผ่านใหม่อีกครั้ง', input('confirm', '', password('new-password')))}${RULE}`, 'บันทึกรหัสผ่าน');
  if (location.hash === '#password') history.replaceState(null, '', location.pathname);
  if (!f) return;
  saving(['กำลังตรวจรหัสผ่านเดิม', 'กำลังบันทึกรหัสผ่านใหม่'], 'เปลี่ยนรหัสผ่านไม่สำเร็จ', async () => {
    if (weak(f)) throw new Error(weak(f));
    const { token, remember } = Shared.staff();
    await keep(await call('staffChangePassword', token, await passwordKey(S.email, f.current), await passwordKey(S.email, f.password), !!remember), remember);
    return { title: 'เปลี่ยนรหัสผ่านแล้ว', text: 'เครื่องอื่นที่เคยเข้าไว้ต้องเข้าใช้งานใหม่', go: enter };
  });
}

(async () => {
  const session = Shared.staff();
  if (!session) { signedOut(); return; }
  showPage('home');
  show('#home', '<p class="loading" role="status">กำลังโหลดข้อมูล</p>');
  try { await keep(session, session.remember); enter(); } catch (e) {
    if (e.signIn) { signedOut(); return; }
    show('#home', `${note('no', esc(e.message))}<button type="button" class="btn">ลองอีกครั้ง</button>`);
    $('#home button').onclick = () => location.reload();
  }
})();
