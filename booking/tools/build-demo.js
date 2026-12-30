// สร้างหน้าตัวอย่างที่ลองกดได้ทุกหน้าโดยไม่ต้องติดตั้ง: npm run demo แล้วเปิด dist/demo ผ่านเว็บเซิร์ฟเวอร์
// ใช้หน้าเว็บและระบบหลังบ้านจริง ทำงานกับบริการ Google จำลองในเบราว์เซอร์ ข้อมูลหายเมื่อปิดหน้า
const fs = require('fs');
const path = require('path');
const { bundle } = require('./bundle');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'demo');
// ใน repo bpgeneral หน้าเว็บอยู่ที่ docs/booking ของ repo
const WEB = [path.join(ROOT, '..', 'docs', 'booking'), path.join(ROOT, 'docs')].find((d) => fs.existsSync(path.join(d, 'home.js')));
const write = (name, text) => { const to = path.join(OUT, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); };

fs.rmSync(OUT, { recursive: true, force: true });
for (const name of fs.readdirSync(WEB, { recursive: true })) {
  const from = path.join(WEB, name);
  // คู่มือและตัวเปิด PDF ไม่จำเป็นในหน้าตัวอย่าง
  if (fs.statSync(from).isDirectory() || name === '.nojekyll' || name === 'config.js' || /^car[\\/](manual|pdfjs)/.test(name)) continue;
  const data = fs.readFileSync(from);
  // หน้าตัวอย่างใช้นโยบายความปลอดภัยของที่เก็บแทน
  write(path.join('app', name), name.endsWith('.html') ? data.toString().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '') : data);
}
fs.copyFileSync(path.join(__dirname, 'demo', 'shim.js'), path.join(OUT, 'app', 'config.js'));
for (const f of ['index.html', 'host.js']) fs.copyFileSync(path.join(__dirname, 'demo', f), path.join(OUT, f));
for (const f of ['google.js', 'sample-room.js', 'sample-car.js']) fs.copyFileSync(path.join(ROOT, 'test', f), path.join(OUT, f));
write('backend.js', `// ระบบหลังบ้านจาก src/ ห่อไว้ในฟังก์ชันเพื่อรับบริการจำลอง\nfunction createBackend(services, Date, console) {\n  const { ${['Session', 'PropertiesService', 'CacheService', 'LockService', 'MailApp', 'SpreadsheetApp', 'DriveApp', 'ScriptApp', 'Utilities', 'ContentService'].join(', ')} } = services;\n${bundle()}\n  return { doPost, setup };\n}\n`);
console.log('สร้างแล้วที่ ' + path.relative(process.cwd(), OUT));
