// หน้าแรกของครู: เข้าใช้งานครั้งเดียว สถานะห้องและรถวันนี้ และคำขอของฉันจากทั้งสองระบบ

const PENDING = 'bpbooking-code'; // รอกรอกรหัส เก็บไว้เพราะมือถืออาจโหลดหน้าใหม่ตอนสลับไปเปิดอีเมล
const params = new URLSearchParams(location.hash.slice(1));
const target = ['room', 'car'].includes(params.get('go')) ? params.get('go') : ''; // ระบบที่ส่งมาให้เข้าใช้งาน
const user = () => Shared.user();
let data = null; // { room, car } จากคำสั่ง home ส่วนที่โหลดไม่ได้มี error
const CAR = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16V7h11v9M14 10h4l3 3v3h-2M3 16h2M9 16h6"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/></svg>';

// ---------- เข้าใช้ครั้งแรก ----------
function loginCard(html) {
  show('#nav', '');
  show('#who', '<a class="btn glass" href="staff.html">เจ้าหน้าที่</a>');
  showPage('enter');
  show('#enter', `<form class="card login"><img src="logo.png" alt="">${html}</form>`);
  return $('#enter form');
}
function askUser() {
  const p = user() || {};
  loginCard(`<h1>ยินดีต้อนรับ</h1><p>เข้าใช้งานครั้งเดียว ใช้ได้ทั้งจองห้องและขอใช้รถ ครั้งแรกระบบจะส่งรหัสไปยืนยันที่อีเมล ครั้งต่อไปเข้าได้เลยในเครื่องนี้</p>
    ${field('อีเมลโรงเรียน', emailInput(p.email))}${pickField('title', 'คำนำหน้า', p.title, '')}<div class="names">${field('ชื่อ', input('firstName', p.firstName, 'maxlength="35" autocomplete="given-name" required'))}${field('นามสกุล', input('lastName', p.lastName, 'maxlength="35" autocomplete="family-name" required'))}</div>
    <button class="btn main big">รับรหัสทางอีเมล</button><p class="mut">ถ้าใช้เครื่องร่วมกับผู้อื่น ให้กด "เปลี่ยนผู้ใช้" เมื่อใช้เสร็จ</p>`).onsubmit = (e) => {
    e.preventDefault();
    const f = readPicks(Object.fromEntries(new FormData(e.target)));
    const email = f.email.trim().toLowerCase();
    // คนเดิมที่กลับมายืนยันใหม่ ต้องไม่เสียตำแหน่ง สังกัด และเบอร์ที่จำไว้
    sendCode({ ...(p.email === email && p), email, title: f.title, firstName: f.firstName.trim(), lastName: f.lastName.trim() });
  };
}
/** กดซ้ำได้เสมอ จึงไม่ต้องเตือนว่าอาจบันทึกไปแล้ว */
const again = (step, failTitle, work) => saving([step], failTitle, () => work().catch((e) => { throw new Error(e.message); }));
const sendCode = (next) => again('กำลังส่งรหัสไปที่อีเมล', 'ส่งรหัสไม่สำเร็จ', async () => {
  const pending = { challenge: await call('userRequestCode', next.email), next, at: Date.now() };
  store.set(PENDING, pending);
  askCode(pending);
  return { title: 'ส่งรหัสแล้ว', text: 'เปิดอีเมล ' + next.email, label: 'กรอกรหัส', go: () => $('#enter [name=code]').focus() };
});
function askCode({ challenge, next }) {
  const form = loginCard(`<h1>กรอกรหัสจากอีเมล</h1><p>ส่งรหัส 8 หลักไปที่ <b>${esc(next.email)}</b> แล้ว ใช้ได้ 10 นาที ถ้าไม่พบใน 1-2 นาที ให้ดูในจดหมายขยะ</p>
    <div class="row"><a class="btn" href="https://mail.google.com/mail/?authuser=${encodeURIComponent(next.email)}" target="_blank" rel="noopener">เปิดอีเมล</a></div>
    ${field('รหัส 8 หลัก', input('code', '', 'inputmode="numeric" autocomplete="one-time-code" pattern="\\s*[0-9]{8}\\s*" title="ตัวเลข 8 หลัก" required'))}
    <button class="btn main big">ยืนยันและเข้าใช้งาน</button><div class="row"><button type="button" class="btn" data-again>ส่งรหัสใหม่</button><button type="button" class="btn" data-back>แก้อีเมล</button></div>`);
  form.onsubmit = (e) => {
    e.preventDefault();
    again('กำลังตรวจรหัส', 'ยืนยันไม่สำเร็จ', async () => {
      const { token } = await call('userVerifyCode', challenge, form.elements.code.value.trim());
      store.drop(PENDING);
      Shared.setUser({ ...next, token });
      return { title: 'ยืนยันอีเมลแล้ว', text: 'ครั้งต่อไปเข้าใช้งานในเครื่องนี้ได้เลย ทั้งจองห้องและขอใช้รถ', label: 'เริ่มใช้งาน', go: enter };
    });
  };
  $('[data-again]', form).onclick = () => sendCode(next);
  $('[data-back]', form).onclick = () => { store.drop(PENDING); Shared.setUser({ ...next, token: '' }); askUser(); };
}
function enter() {
  if (target) { location.replace(target + '/index.html'); return; }
  const u = user();
  show('#nav', `<a href="#" data-page="home">${icon('home')}<span>หน้าแรก</span></a><a href="room/index.html">${icon('door')}<span>จองห้อง</span></a><a href="car/index.html">${CAR}<span>ขอใช้รถ</span></a><a href="#mine" data-page="mine">${icon('list')}<span class="only-d">คำขอของฉัน</span><span class="only-m">คำขอ</span></a>`);
  drawWho(u.firstName + ' ' + u.lastName, u.position || 'ครู', ['<button type="button" data-out>เปลี่ยนผู้ใช้</button>', '<a href="staff.html">สำหรับเจ้าหน้าที่และผู้บริหาร</a>']);
  $('[data-out]').onclick = () => { data = null; store.drop('bpbooking-room-keys'); Shared.setUser(null); askUser(); };
  $('#hello').textContent = 'สวัสดี ' + u.firstName;
  $('#todayName').textContent = dayLong(today());
  route();
  load();
}

// ---------- ข้อมูล ----------
let loadedAt = 0;
async function load() {
  loadedAt = Date.now();
  try { data = await call('home', user().token); } catch (e) {
    if (e.signIn) { Shared.setUser({ ...user(), token: '' }); askUser(); return; }
    if (!data) data = { room: { error: e.message }, car: { error: e.message } };
  }
  if ($('#enter').hidden) draw();
}
const refresh = () => { if (!document.hidden && data && user() && user().token && $('#enter').hidden && Date.now() - loadedAt > 60000) load(); };
setInterval(refresh, 120000);
document.addEventListener('visibilitychange', refresh);

const CAR_DONE = { 'ไม่อนุมัติ': 'no', 'ยกเลิก': 'no', 'เสร็จสิ้น': 'off' };
/** คำขอของสองระบบในรูปแบบเดียวกัน state: wait ok no off */
function requests() {
  const rooms = (data.room.requests || []).map((r) => {
    const s = statusOf(r);
    return { system: 'room', kind: 'ห้อง', no: r.no, title: r.title, detail: r.roomName + ' · ' + dayFull(r.date) + ' ' + span(r) + ' น.', at: r.date + ' ' + r.startTime, end: r.date + ' ' + r.endTime,
      state: s.done ? 'off' : r.status === 'ยกเลิก' ? 'no' : s.kind, text: s.text };
  });
  const cars = (data.car.requests || []).map((r) => {
    const state = CAR_DONE[r.status] || (r.status.startsWith('รอ') ? 'wait' : 'ok');
    return { system: 'car', kind: 'รถ', no: r.no, title: r.destination, detail: (r.vehicle || 'ขอ' + r.vehicleType) + ' · ' + dayFull(r.startDate) + ' ' + hm(r.startTime) + ' น. ถึง ' + (r.endDate === r.startDate ? '' : dayFull(r.endDate) + ' ') + hm(r.endTime) + ' น.',
      at: r.startDate + ' ' + r.startTime, end: r.endDate + ' ' + r.endTime, state, text: r.status };
  });
  return [...rooms, ...cars].sort((a, b) => (a.at < b.at ? 1 : -1));
}
const isAhead = (r) => (r.state === 'wait' || r.state === 'ok') && r.end > thaiNow();
const rows = (list) => `<ul class="reqs">${list.map((r) => `<li><a href="${r.system}/index.html#no=${encodeURIComponent(r.no)}"><span class="kind ${r.system}">${r.kind}</span><div><b>${esc(r.title)}</b><span class="mut">${esc(r.detail)}<br>เลขที่ ${esc(r.no)}</span></div>${pill(r.state, r.text)}</a></li>`).join('')}</ul>`;
const errors = () => ['room', 'car'].filter((k) => data[k].error).map((k) => note('no', `ส่วน${k === 'room' ? 'จองห้อง' : 'ขอใช้รถ'}: ${esc(data[k].error)}`)).join('');

// ---------- หน้าแรก ----------
/** รถที่กำลังใช้งานตอนนี้ */
function busyCars() {
  const now = thaiNow();
  return data.car.fleet.filter((v) => data.car.bookings.some((b) => b.vehicle === v.name && (b.state === 'out' || (b.state === 'ok' && b.startDate + ' ' + b.startTime <= now && b.endDate + ' ' + b.endTime > now))));
}
function drawHome() {
  const blank = !data;
  const { room = {}, car = {} } = data || {};
  const rooms = room.rooms && room.rooms.map((r) => roomNow(room, r));
  const freeRooms = rooms && rooms.filter((s) => s.kind === 'free').length;
  const freeCars = car.fleet && car.fleet.length - busyCars().length;
  const all = blank ? [] : requests().filter(isAhead).reverse(); // ใกล้ถึงวันใช้มาก่อน
  const count = (state) => (blank ? '–' : all.filter((r) => r.state === state).length);
  show('#kpis', kpi(rooms ? freeRooms : '–', 'ห้องว่างตอนนี้', rooms ? 'จาก ' + rooms.length + ' ห้อง' : ' ', 'door') + kpi(car.fleet ? freeCars : '–', 'รถว่างตอนนี้', car.fleet ? 'จาก ' + car.fleet.length + ' คัน' : ' ', 'ok')
    + kpi(count('wait'), 'คำขอรออนุมัติ', 'ของฉัน', 'clock') + kpi(count('ok'), 'อนุมัติแล้ว', 'ยังไม่ถึงวันใช้', 'cal'));
  show('#home', `${blank ? '' : errors()}${room.announcement ? note('warn', '<b>ประกาศ:</b> ' + esc(room.announcement)) : ''}
    <div class="gate"><div class="card"><h2>จองห้อง</h2><p>เลือกห้องที่ว่าง จัดผังที่นั่ง และขออุปกรณ์หรือภาพขึ้นจอ</p><div class="row"><a class="btn main" href="room/index.html#book">${icon('plus')}จองห้อง</a><a class="btn" href="room/index.html#calendar">${icon('cal')}ตารางห้อง</a></div></div>
    <div class="card"><h2>ขอใช้รถ</h2><p>ขอรถและพนักงานขับไปราชการ แนบเอกสารและเซ็นชื่อได้ในหน้าเดียว</p><div class="row"><a class="btn main" href="car/index.html#new">${icon('plus')}ขอใช้รถ</a><a class="btn" href="car/index.html#cal">${icon('cal')}ตารางรถ</a></div></div></div>
    <div class="card"><div class="split"><h2>คำขอของฉันที่กำลังจะถึง</h2><a class="btn ghost" href="#mine">ดูทั้งหมด</a></div>${blank ? '<p class="loading" role="status">กำลังโหลดคำขอ</p>' : all.length ? rows(all.slice(0, 5)) : empty('ยังไม่มีคำขอที่รอใช้งาน')}</div>`);
}

// ---------- คำขอของฉัน ----------
const FILTERS = [['', 'ทั้งหมด', () => true], ['room', 'ห้อง', (r) => r.system === 'room'], ['car', 'รถ', (r) => r.system === 'car'], ['wait', 'รออนุมัติ', (r) => r.state === 'wait'], ['ok', 'อนุมัติแล้ว', (r) => r.state === 'ok']];
let filter = '';
function drawMine() {
  if (!data) { show('#mine', '<h1>คำขอของฉัน</h1><p class="loading" role="status">กำลังโหลดคำขอ</p>'); return; }
  const all = requests();
  const list = all.filter(FILTERS.find((f) => f[0] === filter)[2]);
  show('#mine', `<div class="split"><div><h1>คำขอของฉัน</h1><p class="mut">${esc(user().email)}</p></div></div>${errors()}
    <div class="chips" role="group" aria-label="กรองคำขอ">${FILTERS.map(([k, t, test]) => `<button type="button" data-filter="${k}" class="${filter === k ? 'on' : ''}" aria-pressed="${filter === k}">${t} ${all.filter(test).length}</button>`).join('')}</div>
    <div class="card">${list.length ? rows(list) : empty('ไม่มีคำขอ')}</div>`);
  $$('[data-filter]').forEach((b) => { b.onclick = () => { filter = b.dataset.filter; drawMine(); $(`[data-filter="${filter}"]`).focus(); }; });
}

function draw() { if ($('#mine').hidden) drawHome(); else drawMine(); }
function route() {
  const page = location.hash === '#mine' ? 'mine' : 'home';
  showPage(page);
  $$('#nav a').forEach((a) => { const on = a.dataset.page === page; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  draw();
}
addEventListener('hashchange', () => { if ($('#enter').hidden) route(); });

const pending = store.get(PENDING);
if (user() && user().token) enter();
else if (pending && Date.now() - pending.at < 10 * 60000) askCode(pending);
else askUser();
