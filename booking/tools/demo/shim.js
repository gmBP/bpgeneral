// ใช้แทน config.js ในหน้าตัวอย่าง: ส่งคำสั่งไปที่ระบบจำลองในหน้าหลักแทนการเรียก Apps Script
const API_URL = 'demo';
{
  const wait = {};
  let last = 0;
  const tell = (m) => parent.postMessage({ demo: true, ...m }, '*');
  window.fetch = (url, { body }) => new Promise((ok) => { const id = ++last; wait[id] = (text) => ok({ json: async () => JSON.parse(text) }); tell({ id, body }); });
  addEventListener('message', (e) => { if (e.source === parent && wait[e.data.id]) { wait[e.data.id](e.data.text); delete wait[e.data.id]; } });

  // ข้อมูลในเครื่องเก็บไว้ในชื่อของเฟรม ซึ่งอยู่ต่อเมื่อเปลี่ยนหน้าในเฟรมเดิม
  let data = {};
  try { data = JSON.parse(window.name) || {}; } catch (e) { /* เปิดหน้านี้เองโดยไม่ผ่านหน้าหลัก */ }
  const save = () => { window.name = JSON.stringify(data); };
  const area = { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; save(); }, removeItem: (k) => { delete data[k]; save(); } };
  for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { value: area });

  window.print = () => tell({ say: 'หน้าตัวอย่างพิมพ์ไม่ได้ ระบบจริงจะเปิดหน้าต่างพิมพ์และบันทึกเป็น PDF ได้' });
  addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const stop = (m) => { e.preventDefault(); tell(m); };
    if (href.startsWith('tel:')) e.preventDefault();
    else if (a.href.startsWith('https://mail.google.com/')) stop({ say: 'หน้าตัวอย่างไม่ส่งอีเมลจริง กดปุ่ม "อีเมล" มุมขวาบนเพื่อดูรหัส' });
    else if (a.hasAttribute('download')) stop({ say: 'หน้าตัวอย่างดาวน์โหลดไฟล์ไม่ได้ ระบบจริงดาวน์โหลดได้ตามปกติ' });
    else if (/manual\//.test(href)) stop({ say: 'หน้าตัวอย่างไม่มีคู่มือ ระบบจริงเปิดได้ตามปกติ' });
    else if (a.target === '_blank') stop({ paper: a.href });
  }, true);
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) tell({ say: 'หน้าตัวอย่างดาวน์โหลดไฟล์ไม่ได้ ระบบจริงดาวน์โหลดได้ตามปกติ' }); else click.call(this); };
}
