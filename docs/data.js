// แก้ลิงก์ระบบและเอกสารได้ที่ไฟล์นี้ไฟล์เดียว ระบบหรือเอกสารที่ยังไม่มีลิงก์ให้เว้น url เป็น ''
const SYSTEMS = [
  { name: 'จองห้อง', desc: 'ดูห้องว่าง ส่งคำขอ ติดตามการอนุมัติ', url: 'https://gmbp.github.io/RoomBPBK/', icon: 'M5 21V4h11v17M3 21h18M12.5 12h.5' },
  { name: 'ขอใช้รถ', desc: 'ขอใช้รถราชการ ดูตารางรถ', url: 'https://gmbp.github.io/CarBPBK/', icon: 'M3 16V7h11v9M14 10h4l3 3v3h-2M3 16h2M9 16h6M7 18.5a1.8 1.8 0 1 0 0-.1M17 18.5a1.8 1.8 0 1 0 0-.1' },
  { name: 'แจ้งซ่อม', desc: 'แจ้งซ่อมอาคารสถานที่และอุปกรณ์', url: 'https://script.google.com/a/macros/bp-school.ac.th/s/AKfycbzrO5pX6nGsX2hOlESOA8CjvycUVkzB-jWqgF4envAoLRs3Hfpsa-Ac6k32vz-51itJmQ/exec', icon: 'M14.5 5.5a4 4 0 0 0 5 5L11 19a2.1 2.1 0 0 1-3-3l8.500-8.500-2-2z' },
  { name: 'แจ้งซ่อมแอร์', desc: 'แจ้งซ่อมเครื่องปรับอากาศ', url: 'https://script.google.com/macros/s/AKfycbwM6YKevgSZv0sUmQX4KG7sS8RM0B43S3Spktkfafl0Ena8p20LK-s2ZdSJEB-2uxJGkg/exec', icon: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.500-2.500M9.5 19.5 12 17l2.500 2.500' },
];
const D = (id) => `https://drive.google.com/file/d/${id}/view`;
// เอกสารเดียวกันใส่รวมเป็นรายการเดียว มีไฟล์ชนิดไหนก็ใส่ word หรือ pdf
const FILES = [
  { type: 'แบบฟอร์ม', name: 'อค-02 ขออนุญาตปรับปรุงอาคารสถานที่', word: D('1zfniWxdhtytVb-G6zRZgWPruGwfF119Q') },
  { type: 'แบบฟอร์ม', name: 'อค-03 ขอเครดิต', word: D('1AL2CRYtf4t9Xox10Tb1X33Ntj6MJGdM3'), pdf: D('1ptGt78CWh2UZ3aHj_aFE2I8_TadWhEle') },
  { type: 'คู่มือ', name: 'คู่มือกลุ่มบริหารทั่วไป สำหรับบุคลากร', word: D('1PqYFfKx7FY1eGJsKIDltuUjoND8XJrFI'), pdf: D('15KCbtO0e6wnO366rFfkbTUgBUT_Tp4eO') },
  { type: 'คู่มือ', name: 'คู่มือกลุ่มบริหารทั่วไป สำหรับบุคคลภายนอก', word: D('15HzLBrLJj0iGb4ydTw0TPuTm6pWFoocy'), pdf: D('15Lqw-YE7N6tb_Xf_8VQpqEoYkKP9_BOi') },
  { type: 'ข้อมูล', name: 'ผังโครงสร้างกลุ่มบริหารทั่วไป', word: D('1Qt37RX6h-MLTtTAxj-5wH8L6Eob5V4eU'), pdf: D('1QVgI1y4oKvU9_jeNlZLRujdDk1fmXyAl') },
  { type: 'ข้อมูล', name: 'สารสนเทศกลุ่มบริหารทั่วไป ปีการศึกษา 2567', pdf: D('13lObM1niwonqRtKvZnM99pDE3XxqRQ4v') },
];
