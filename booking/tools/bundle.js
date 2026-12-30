// รวม src/ เป็นโค้ดไฟล์เดียวสำหรับวางใน Apps Script: npm run bundle ผลอยู่ที่ dist/apps-script/Code.gs
// โค้ดของแต่ละระบบถูกห่อไว้ในฟังก์ชันของตัวเอง ชื่อที่ซ้ำกันของสองระบบจึงไม่ชนกัน
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const EXPORTS = {
  room: ['Room', "ROOM_", 'setup, remindTomorrow, actions, isStaff, home, staffHome, clearTrial, log: log_'],
  car: ['Car', "CAR_", 'setup, actions, isStaff, home, staffHome, clearTrial, log: logHistory_'],
};
const files = (dir) => fs.readdirSync(path.join(SRC, dir)).filter((f) => f.endsWith('.gs')).sort();
const read = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');

/** reverse ใช้ในชุดทดสอบ ตรวจว่าโค้ดไม่ขึ้นกับลำดับไฟล์ */
function bundle({ reverse } = {}) {
  const order = (list) => (reverse ? list.reverse() : list);
  const modules = Object.entries(EXPORTS).map(([dir, [name, prefix, exported]]) => `// ==================== ${dir} ====================
const ${name} = ((PropertiesService) => {
${order(files(dir)).map((f) => `// ----- src/${dir}/${f} -----\n${read(dir, f)}`).join('\n')}
return { ${exported} };
})(propertiesFor_('${prefix}'));
`);
  return [...order(files('.')).map((f) => `// ----- src/${f} -----\n${read(f)}`), ...modules].join('\n');
}
module.exports = { bundle };

if (require.main === module) {
  const out = path.join(__dirname, '..', 'dist', 'apps-script');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'Code.gs'), bundle());
  console.log('สร้าง dist/apps-script/Code.gs แล้ว');
}
