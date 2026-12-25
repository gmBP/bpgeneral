// แก้ลิงก์ระบบและเอกสารได้ที่ไฟล์นี้ไฟล์เดียว ระบบหรือเอกสารที่ยังไม่มีลิงก์ให้เว้น url เป็น ''
const SYSTEMS = [
  { name: 'จองห้อง', desc: 'ดูห้องว่าง ส่งคำขอ ติดตามการอนุมัติ', url: 'https://gmbp.github.io/RoomBPBK/', icon: 'M5 21V4h11v17M3 21h18M12.5 12h.5' },
  { name: 'ขอใช้รถ', desc: 'ขอใช้รถราชการ ดูตารางรถ', url: 'https://gmbp.github.io/CarBPBK/', icon: 'M3 16V7h11v9M14 10h4l3 3v3h-2M3 16h2M9 16h6M7 18.5a1.8 1.8 0 1 0 0-.1M17 18.5a1.8 1.8 0 1 0 0-.1' },
  { name: 'แจ้งซ่อม', desc: 'แจ้งซ่อมอาคารสถานที่และอุปกรณ์', url: '', icon: 'M14.5 5.5a4 4 0 0 0 5 5L11 19a2.1 2.1 0 0 1-3-3l8.500-8.500-2-2z' },
];
const D = (id) => `https://drive.google.com/file/d/${id}/view`;
const FILES = [
  { type: 'แบบฟอร์ม', name: 'อค-02 ขออนุญาตปรับปรุงอาคารสถานที่ (Word)', url: D('1zfniWxdhtytVb-G6zRZgWPruGwfF119Q') },
  { type: 'แบบฟอร์ม', name: 'อค-03 ขอเครดิต (PDF)', url: D('1ptGt78CWh2UZ3aHj_aFE2I8_TadWhEle') },
  { type: 'แบบฟอร์ม', name: 'อค-03 ขอเครดิต (Word)', url: D('1AL2CRYtf4t9Xox10Tb1X33Ntj6MJGdM3') },
  { type: 'คู่มือ', name: 'คู่มือกลุ่มบริหารทั่วไป สำหรับบุคลากร', url: D('15KCbtO0e6wnO366rFfkbTUgBUT_Tp4eO') },
  { type: 'คู่มือ', name: 'คู่มือกลุ่มบริหารทั่วไป สำหรับบุคคลภายนอก', url: D('15Lqw-YE7N6tb_Xf_8VQpqEoYkKP9_BOi') },
  { type: 'ข้อมูล', name: 'ผังโครงสร้างกลุ่มบริหารทั่วไป', url: D('1QVgI1y4oKvU9_jeNlZLRujdDk1fmXyAl') },
  { type: 'ข้อมูล', name: 'สารสนเทศกลุ่มบริหารทั่วไป ปีการศึกษา 2567', url: D('13lObM1niwonqRtKvZnM99pDE3XxqRQ4v') },
];
